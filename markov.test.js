const { MarkovMachine } = require("./markov");

describe("MarkovMachine", () => {
  test("constructor splits words and filters blanks", () => {
    const mm = new MarkovMachine("  the   cat \n\n in   the hat  ");
    expect(mm.words).toEqual(["the", "cat", "in", "the", "hat"]);
  });

  test("makeChains builds correct chain map for simple input", () => {
    const mm = new MarkovMachine("the cat in the hat");
    // Map: the -> [cat, hat], cat -> [in], in -> [the], hat -> [null]
    expect(mm.chains.get("the")).toEqual(["cat", "hat"]);
    expect(mm.chains.get("cat")).toEqual(["in"]);
    expect(mm.chains.get("in")).toEqual(["the"]);
    expect(mm.chains.get("hat")).toEqual([null]);
  });

  test("choice returns an element from the array (deterministic via mocked Math.random)", () => {
    const spy = jest.spyOn(Math, "random").mockReturnValue(0.0); // picks index 0
    expect(MarkovMachine.choice(["a", "b", "c"])).toBe("a");
    spy.mockRestore();
  });

  test("makeText returns <= numWords and only uses words from chains", () => {
    const mm = new MarkovMachine("the cat in the hat");
    const txt = mm.makeText(10);
    const words = txt.split(" ");

    expect(words.length).toBeGreaterThan(0);
    expect(words.length).toBeLessThanOrEqual(10);

    // every emitted word must be a key from chains
    const keys = new Set(mm.chains.keys());
    for (let w of words) {
      expect(keys.has(w)).toBe(true);
    }
  });

  test("makeText can terminate early when it hits null", () => {
    // a -> null always
    const mm = new MarkovMachine("a");
    const txt = mm.makeText(100);
    expect(txt).toBe("a");
  });
});
