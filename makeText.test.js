jest.mock("fs");
jest.mock("axios");

const fs = require("fs");
const axios = require("axios");

describe("CLI helpers", () => {
  let makeText, makeURLText, generateText;

  beforeEach(() => {
    jest.resetModules();
    ({ makeText, makeURLText, generateText } = require("./makeText"));
  });

  test("makeText reads a file and generates text", (done) => {
    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const fakeText = "the cat in the hat";

    fs.readFile.mockImplementation((path, enc, cb) => cb(null, fakeText));

    // generateText logs output, so we just call and ensure it logs something
    makeText("eggs.txt");

    // readFile is async callback style, so wait a tick
    setImmediate(() => {
      expect(fs.readFile).toHaveBeenCalledWith("eggs.txt", "utf8", expect.any(Function));
      expect(logSpy).toHaveBeenCalled(); // it prints generated markov text
      logSpy.mockRestore();
      done();
    });
  });

  test("makeText prints error and exits on file read error", (done) => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const exitSpy = jest.spyOn(process, "exit").mockImplementation(() => { throw new Error("EXIT"); });

    fs.readFile.mockImplementation((path, enc, cb) => cb(new Error("nope")));

    try {
      makeText("NOFILE.txt");
    } catch (e) {
      // process.exit throws our fake error
    }

    setImmediate(() => {
      expect(errSpy).toHaveBeenCalled();
      expect(exitSpy).toHaveBeenCalledWith(1);
      errSpy.mockRestore();
      exitSpy.mockRestore();
      done();
    });
  });

  test("makeURLText fetches a URL and generates text", async () => {
    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    axios.get.mockResolvedValue({ data: "the cat in the hat" });

    await makeURLText("http://example.com");

    expect(axios.get).toHaveBeenCalledWith("http://example.com");
    expect(logSpy).toHaveBeenCalled(); // generated output printed
    logSpy.mockRestore();
  });

  test("makeURLText prints error and exits on axios failure", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const exitSpy = jest.spyOn(process, "exit").mockImplementation(() => { throw new Error("EXIT"); });

    axios.get.mockRejectedValue(new Error("bad url"));

    try {
      await makeURLText("http://bad");
    } catch (e) {
      // process.exit throws our fake error
    }

    expect(errSpy).toHaveBeenCalled();
    expect(exitSpy).toHaveBeenCalledWith(1);

    errSpy.mockRestore();
    exitSpy.mockRestore();
  });
});
