// Python files written into MicroPython's in-memory disk before the child's code runs.
// `machine` and `time` copy the real ESP32 names, so board lessons carry over to hardware.

export const QUEST_PY = `
import sys, _host

class Stop(BaseException):
    pass

_shown = (int, float, str, bool, list)
_g = {}

def _act(problem):
    if problem:
        raise Stop(problem)

def _vars():
    out = []
    for k, v in _g.items():
        if not k.startswith('_') and isinstance(v, _shown):
            out.append(k + '\\x1f' + repr(v)[:24])
    return '\\x1e'.join(out)

def move(steps=1):
    if not isinstance(steps, int):
        raise TypeError('move needs a whole number')
    for _ in range(steps):
        _act(_host.move())

def turn_left():
    _act(_host.turn('left'))

def turn_right():
    _act(_host.turn('right'))

def wall_ahead():
    return _host.sense('wall_ahead')

def floor_color():
    return _host.sense('floor_color')

def at_flag():
    return _host.sense('at_flag')

def gems_left():
    return _host.sense('gems_left')

def jump():
    _act(_host.fx('jump', ''))

def dance():
    _act(_host.fx('dance', ''))

def party():
    _act(_host.fx('party', ''))

def color(name):
    _act(_host.fx('color', str(name)))

def _print(*items, sep=' ', end='\\n'):
    _act(_host.say(str(sep).join([str(i) for i in items])))

def _input(prompt=''):
    answer = _host.answer(str(prompt))
    if answer is False:
        raise Stop('need-input')
    _print(str(prompt) + answer)
    return answer

def _trace(frame, event, arg):
    if frame.f_code.co_filename == 'main.py':
        if event == 'line':
            _act(_host.line(frame.f_lineno, _vars()))
        return _trace
    return None

def run(source):
    _g.clear()
    _g['__name__'] = '__main__'
    for f in (move, turn_left, turn_right, wall_ahead, floor_color, at_flag, gems_left, jump, dance, party, color):
        _g[f.__name__] = f
    _g['print'] = _print
    _g['input'] = _input
    code = compile(source, 'main.py', 'exec')
    reason = ''
    sys.settrace(_trace)
    try:
        exec(code, _g)
    except Stop as s:
        reason = s.args[0]
    finally:
        sys.settrace(None)
    _host.done(_vars())
    return reason
`;

export const MACHINE_PY = `
import _host

class Pin:
    IN = 1
    OUT = 3
    PULL_UP = 2

    def __init__(self, number, mode=-1, pull=None):
        self.number = number
        self.mode = mode
        problem = _host.pin(number, mode)
        if problem:
            raise ValueError(problem)

    def value(self, v=None):
        if v is None:
            return _host.read(self.number)
        problem = _host.write(self.number, 1 if v else 0)
        if problem:
            raise ValueError(problem)

    def on(self):
        self.value(1)

    def off(self):
        self.value(0)
`;

export const TIME_PY = `
import _host

def sleep(seconds):
    _host.sleep(float(seconds))

def sleep_ms(ms):
    sleep(ms / 1000)
`;
