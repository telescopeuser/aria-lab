# Run once, unseen, each time Python starts (index.html sends it): plain words where this Python cannot do what a book says, and an end to
# a loop that prints for ever, which would stop the whole page.
def _hey_aria():
    import builtins, sys, time
    from IPython import get_ipython
    ip, most, lines = get_ipython(), 100000, 10000      # 45,000 short lines stop the page for 20 seconds; 10,000 are shown at once

    class Stopped(BaseException):
        def _render_traceback_(self):
            return [str(self)]

    def no_input(*a, **k):
        raise Stopped('input() does not work here. Write the value in the cell instead, for example: name = "Ada"')

    async def no_install(*a, **k):
        raise Stopped("Nothing can be added to this Python. It has NumPy, pandas and Matplotlib.")

    # What is printed goes to the page in larger pieces: a hundred thousand small ones would stop it
    # (at the kernel's own call-back, set again before each cell: IPython puts sys.stdout.write back, the kernel its call-back)
    out, waiting, state = sys.stdout, [], {"n": 0, "lines": 0, "last": 0.0}

    def flush():
        if waiting:
            text = "".join(waiting)
            waiting.clear()
            state["send"](out.name, text)
        state["last"] = time.monotonic()

    def limited(name, text):
        waiting.append(str(text))
        state["n"] += len(waiting[-1])
        state["lines"] += waiting[-1].count("\n")
        if state["n"] > most or state["lines"] > lines:
            flush()
            state["n"] = state["lines"] = 0
            raise Stopped("Stopped: this cell printed too much (over 10,000 lines or 100,000 characters). Does its loop ever end?")
        if time.monotonic() - state["last"] > 0.1:
            flush()

    def before(f):
        def g(*a, **k):
            flush()
            return f(*a, **k)
        return g

    def begin(*a):
        state["n"] = state["lines"] = 0
        builtins.input = no_input
        if out.publish_stream_callback is not limited:
            state["send"], out.publish_stream_callback = out.publish_stream_callback, limited

    def plain(self, etype, value, tb, tb_offset=None):
        more = "This Python has NumPy, pandas and Matplotlib. Nothing can be added to it." if issubclass(etype, ModuleNotFoundError) else 'To use a file of yours, press "Add a file" above this notebook. Then write its name exactly as it is shown there.'
        text = [f"{etype.__name__}: {value}", more]
        self._showtraceback(etype, value, text)
        return text

    out.flush = flush
    ip.display_pub.publish, ip._showtraceback = before(ip.display_pub.publish), before(ip._showtraceback)
    ip.events.register("pre_run_cell", begin)
    ip.events.register("post_run_cell", lambda *a: flush())
    ip.set_custom_exc((ModuleNotFoundError, FileNotFoundError), plain)
    import piplite
    piplite.install = no_install
    begin()
    ip.execution_count -= 1      # so that the first cell a student runs is number 1 in its messages too


_hey_aria()
del _hey_aria
