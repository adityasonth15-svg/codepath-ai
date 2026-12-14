import type { PythonRunResult, TestCaseEvalResult, TraceResult } from '../types';

export type PyodideStatus = 'idle' | 'loading' | 'ready' | 'error';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
    delete: (name: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
const PYODIDE_SCRIPT_URL = `${PYODIDE_INDEX_URL}pyodide.js`;

let pyodideInstance: PyodideInstance | null = null;
let loadPromise: Promise<PyodideInstance> | null = null;
let currentStatus: PyodideStatus = 'idle';
const listeners = new Set<(status: PyodideStatus) => void>();

function setStatus(status: PyodideStatus) {
  currentStatus = status;
  listeners.forEach((fn) => fn(status));
}

export function getPyodideStatus(): PyodideStatus {
  return currentStatus;
}

export function subscribePyodideStatus(fn: (status: PyodideStatus) => void): () => void {
  listeners.add(fn);
  fn(currentStatus);
  return () => listeners.delete(fn);
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide script')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Pyodide WebAssembly runtime'));
    document.head.appendChild(script);
  });
}

export async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodideInstance) return pyodideInstance;
  if (loadPromise) return loadPromise;

  setStatus('loading');
  loadPromise = (async () => {
    try {
      await loadScript(PYODIDE_SCRIPT_URL);
      if (!window.loadPyodide) {
        throw new Error('Pyodide loader did not initialize.');
      }
      const py = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodideInstance = py;
      setStatus('ready');
      return py;
    } catch (err) {
      loadPromise = null;
      setStatus('error');
      throw err;
    }
  })();

  return loadPromise;
}

const RUNNER_PY = `
import io, json, sys, traceback

def _codepath_run(source_code):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = stdout_buf, stderr_buf
    ok = True
    try:
        compiled = compile(source_code, "<codepath_script.py>", "exec")
        namespace = {"__name__": "__main__"}
        exec(compiled, namespace, namespace)
    except Exception:
        ok = False
        exc_type, exc_val, exc_tb = sys.exc_info()
        tb_entries = traceback.extract_tb(exc_tb)
        user_entries = [f for f in tb_entries if f.filename == "<codepath_script.py>"]
        if user_entries:
            stderr_buf.write("Traceback (most recent call last):\\n")
            stderr_buf.write("".join(traceback.format_list(user_entries)))
        stderr_buf.write("".join(traceback.format_exception_only(exc_type, exc_val)))
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    return json.dumps({
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "success": ok,
    })
`;

const TRACER_PY = `
import io, json, sys, traceback, types

def _safe_repr(val):
    try:
        r = repr(val)
        return r if len(r) <= 120 else r[:117] + "..."
    except Exception:
        return f"<{type(val).__name__}>"

def _is_user_var(name, val):
    if name.startswith("__") and name.endswith("__"):
        return False
    if isinstance(val, (types.ModuleType, types.FunctionType, type)):
        return False
    return True

def _codepath_trace(source_code, max_steps=250):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = stdout_buf, stderr_buf

    steps = []
    truncated = False
    prev_line = None
    prev_snapshots = {}
    code_lines = source_code.splitlines()

    class _StepLimitReached(Exception):
        pass

    def _collect_frames(frame):
        chain = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == "<user_code>":
                chain.append(f)
            f = f.f_back
        chain.reverse()
        result = []
        for idx, fr in enumerate(chain):
            fname = "<module>" if fr.f_code.co_name == "<module>" else fr.f_code.co_name
            frame_key = f"{idx}:{fname}"
            prev_vars = prev_snapshots.get(frame_key, {})
            curr_vars = {}
            locals_list = []
            for k, v in fr.f_locals.items():
                if not _is_user_var(k, v):
                    continue
                val_str = _safe_repr(v)
                t_name = type(v).__name__
                curr_vars[k] = val_str
                changed = (k not in prev_vars) or (prev_vars[k] != val_str)
                locals_list.append({
                    "name": k,
                    "value": val_str,
                    "type": t_name,
                    "changed": changed,
                })
            prev_snapshots[frame_key] = curr_vars
            result.append({
                "functionName": fname,
                "line": fr.f_lineno,
                "locals": locals_list,
            })
        return result

    def _tracer(frame, event, arg):
        nonlocal prev_line, truncated
        if frame.f_code.co_filename != "<user_code>":
            return None
        if event not in ("line", "call", "return", "exception"):
            return _tracer
        if len(steps) >= max_steps:
            truncated = True
            raise _StepLimitReached()

        lineno = frame.f_lineno
        fname = "<module>" if frame.f_code.co_name == "<module>" else frame.f_code.co_name
        line_text = code_lines[lineno - 1].strip() if 1 <= lineno <= len(code_lines) else ""
        frames_data = _collect_frames(frame)

        ret_val = None
        exc_text = None
        if event == "call":
            if fname == "<module>":
                return _tracer
            explanation = f"Called function {fname}() at line {lineno}"
        elif event == "return":
            ret_val = _safe_repr(arg)
            if fname == "<module>":
                explanation = "Finished script execution."
            else:
                explanation = f"Returning {ret_val} from {fname}()"
        elif event == "exception":
            exc_text = f"{arg[0].__name__}: {arg[1]}"
            explanation = f"Exception raised at line {lineno}: {exc_text}"
        else:
            explanation = f"Line {lineno} in {fname}: {line_text}"

        steps.append({
            "stepNumber": len(steps) + 1,
            "line": lineno,
            "prevLine": prev_line,
            "event": event,
            "functionName": fname,
            "frames": frames_data,
            "stdout": stdout_buf.getvalue(),
            "returnValue": ret_val,
            "exceptionText": exc_text,
            "explanation": explanation,
        })
        prev_line = lineno
        return _tracer

    error_msg = None
    try:
        compiled = compile(source_code, "<user_code>", "exec")
        namespace = {"__name__": "__main__"}
        sys.settrace(_tracer)
        exec(compiled, namespace, namespace)
    except _StepLimitReached:
        pass
    except Exception:
        exc_type, exc_val, exc_tb = sys.exc_info()
        tb_entries = traceback.extract_tb(exc_tb)
        user_entries = [f for f in tb_entries if f.filename == "<user_code>"]
        if user_entries:
            stderr_buf.write("Traceback (most recent call last):\\n")
            stderr_buf.write("".join(traceback.format_list(user_entries)))
        stderr_buf.write("".join(traceback.format_exception_only(exc_type, exc_val)))
        error_msg = "".join(traceback.format_exception_only(exc_type, exc_val)).strip()
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old_out, old_err

    return json.dumps({
        "steps": steps,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "error": error_msg,
        "truncated": truncated,
    })
`;

const GRADER_PY = `
import copy, io, json, sys, time, traceback

class _TestCaseTimeoutError(Exception):
    pass

def _format_val(v):
    try:
        r = repr(v)
        return r if len(r) <= 140 else r[:137] + "..."
    except Exception:
        return f"<{type(v).__name__}>"

def _codepath_grade_cases(source_code, fn_name, cases_json, max_steps=60000, max_seconds=1.5):
    cases = json.loads(cases_json)
    results = []

    # 1. Compile and execute module definitions once with loop guard
    compile_error = None
    namespace = {"__name__": "__codepath_test__"}
    stdout_buf = io.StringIO()
    old_out = sys.stdout
    sys.stdout = stdout_buf

    def _make_guard():
        state = {"steps": 0, "deadline": time.perf_counter() + max_seconds}
        def _guard(frame, event, arg):
            if event == "line":
                state["steps"] += 1
                if state["steps"] > max_steps or (state["steps"] % 400 == 0 and time.perf_counter() > state["deadline"]):
                    raise _TestCaseTimeoutError("Time Limit Exceeded (possible infinite loop)")
            return _guard
        return _guard

    try:
        compiled = compile(source_code, "<solution.py>", "exec")
        sys.settrace(_make_guard())
        exec(compiled, namespace, namespace)
    except _TestCaseTimeoutError as te:
        compile_error = str(te)
    except Exception:
        exc_type, exc_val, exc_tb = sys.exc_info()
        tb_entries = [f for f in traceback.extract_tb(exc_tb) if f.filename == "<solution.py>"]
        lines = []
        if tb_entries:
            lines.append("Traceback (most recent call last):\\n")
            lines.extend(traceback.format_list(tb_entries))
        lines.extend(traceback.format_exception_only(exc_type, exc_val))
        compile_error = "".join(lines).strip()
    finally:
        sys.settrace(None)
        sys.stdout = old_out

    fn = namespace.get(fn_name) if compile_error is None else None
    if compile_error is None and not callable(fn):
        compile_error = f"Function '{fn_name}' was not found. Keep the exact starter function name."

    for tc in cases:
        t0 = time.perf_counter()
        tc_id = tc["id"]
        is_sample = bool(tc.get("isSample", False))
        input_display = tc["inputDisplay"]
        expected = tc["expected"]
        expected_display = _format_val(expected)

        if compile_error is not None:
            results.append({
                "id": tc_id,
                "isSample": is_sample,
                "inputDisplay": input_display,
                "expectedDisplay": expected_display,
                "actualDisplay": "—",
                "passed": False,
                "timedOut": "Time Limit Exceeded" in compile_error,
                "error": compile_error,
                "durationMs": max(1, int((time.perf_counter() - t0) * 1000)),
            })
            continue

        args_copy = copy.deepcopy(tc["args"])
        case_out = io.StringIO()
        old_out = sys.stdout
        sys.stdout = case_out
        timed_out = False
        err_msg = None
        actual = None
        passed = False

        try:
            sys.settrace(_make_guard())
            actual = fn(*args_copy)
            passed = (actual == expected) and (type(actual) is bool) == (type(expected) is bool)
        except _TestCaseTimeoutError as te:
            timed_out = True
            err_msg = str(te)
        except Exception:
            exc_type, exc_val, exc_tb = sys.exc_info()
            tb_entries = [f for f in traceback.extract_tb(exc_tb) if f.filename == "<solution.py>"]
            lines = []
            if tb_entries:
                lines.append("Traceback (most recent call last):\\n")
                lines.extend(traceback.format_list(tb_entries))
            lines.extend(traceback.format_exception_only(exc_type, exc_val))
            err_msg = "".join(lines).strip()
        finally:
            sys.settrace(None)
            sys.stdout = old_out

        results.append({
            "id": tc_id,
            "isSample": is_sample,
            "inputDisplay": input_display,
            "expectedDisplay": expected_display,
            "actualDisplay": "Timeout" if timed_out else ("Error" if err_msg else _format_val(actual)),
            "passed": passed,
            "timedOut": timed_out,
            "error": err_msg,
            "durationMs": max(1, int((time.perf_counter() - t0) * 1000)),
        })

    return json.dumps(results)
`;

let helpersRegistered = false;

async function ensureHelpers(): Promise<PyodideInstance> {
  const py = await ensurePyodide();
  if (!helpersRegistered) {
    await py.runPythonAsync(RUNNER_PY);
    await py.runPythonAsync(TRACER_PY);
    await py.runPythonAsync(GRADER_PY);
    helpersRegistered = true;
  }
  return py;
}

export async function runPythonCode(code: string): Promise<PythonRunResult> {
  const start = performance.now();
  try {
    const py = await ensureHelpers();
    py.globals.set('_cp_src', code);
    const rawJson = (await py.runPythonAsync('_codepath_run(_cp_src)')) as string;
    py.globals.delete('_cp_src');
    const parsed = JSON.parse(rawJson) as {
      stdout: string;
      stderr: string;
      success: boolean;
    };
    return {
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      success: parsed.success,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err) {
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Failed to execute Python code.',
      success: false,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }
}

export async function tracePythonCode(code: string, maxSteps = 250): Promise<TraceResult> {
  try {
    const py = await ensureHelpers();
    py.globals.set('_cp_trace_src', code);
    py.globals.set('_cp_trace_max', maxSteps);
    const rawJson = (await py.runPythonAsync(
      '_codepath_trace(_cp_trace_src, _cp_trace_max)'
    )) as string;
    py.globals.delete('_cp_trace_src');
    py.globals.delete('_cp_trace_max');
    return JSON.parse(rawJson) as TraceResult;
  } catch (err) {
    return {
      steps: [],
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Failed to trace Python code.',
      error: err instanceof Error ? err.message : 'Trace error',
    };
  }
}

export async function evaluatePythonTestCases(params: {
  code: string;
  functionName: string;
  cases: {
    id: string;
    isSample: boolean;
    args: unknown[];
    expected: unknown;
    inputDisplay: string;
  }[];
}): Promise<TestCaseEvalResult[]> {
  try {
    const py = await ensureHelpers();
    py.globals.set('_cp_grade_src', params.code);
    py.globals.set('_cp_grade_fn', params.functionName);
    py.globals.set('_cp_grade_cases', JSON.stringify(params.cases));
    const rawJson = (await py.runPythonAsync(
      '_codepath_grade_cases(_cp_grade_src, _cp_grade_fn, _cp_grade_cases)'
    )) as string;
    py.globals.delete('_cp_grade_src');
    py.globals.delete('_cp_grade_fn');
    py.globals.delete('_cp_grade_cases');
    return JSON.parse(rawJson) as TestCaseEvalResult[];
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to run Pyodide grader.';
    return params.cases.map((tc) => ({
      id: tc.id,
      isSample: tc.isSample,
      inputDisplay: tc.inputDisplay,
      expectedDisplay: JSON.stringify(tc.expected),
      actualDisplay: 'Error',
      passed: false,
      timedOut: false,
      error: message,
      durationMs: 1,
    }));
  }
}
