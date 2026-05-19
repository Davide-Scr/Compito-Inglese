window.addEventListener("DOMContentLoaded", () => {
    const terminalBody = document.getElementById("terminalBody");
    const terminalInput = document.getElementById("terminalInput");
    const terminalPrompt = document.getElementById("terminalPrompt");

    if (!terminalBody || !terminalInput || !terminalPrompt) {
        return;
    }

    const fileSystem = {
        "/home/student": {
            dirs: ["Documents", "Projects"],
            files: {
                "linux-day.txt": "Linux Day is about open source and the terminal.",
            },
        },
        "/home/student/Documents": {
            dirs: [],
            files: {
                "notes.txt": "My first notes in Linux.",
            },
        },
        "/home/student/Projects": {
            dirs: ["linux_day"],
            files: {},
        },
        "/home/student/Projects/linux_day": {
            dirs: [],
            files: {
                "README.txt": "Welcome to the linux_day project.",
            },
        },
    };

    let currentDir = "/home/student";

    const commands = ["pwd", "ls", "cd", "mkdir", "touch", "cat", "clear", "help", "write"];

    const setPrompt = () => {
        terminalPrompt.textContent = `student@linux-day:${currentDir.replace("/home/student", "~")}$`;
    };

    const printLine = (text, className) => {
        const line = document.createElement("div");
        line.className = `terminal-line${className ? " " + className : ""}`;
        line.textContent = text;
        terminalBody.appendChild(line);
        terminalBody.scrollTop = terminalBody.scrollHeight;
    };

    const showCommand = (commandText) => {
        printLine(`${terminalPrompt.textContent} ${commandText}`);
    };

    const handlePwd = () => {
        printLine(currentDir);
    };

    const handleLs = () => {
        const node = fileSystem[currentDir];
        const items = [...node.dirs, ...Object.keys(node.files)];
        printLine(items.join("  "));
    };

    const resolvePath = (inputPath) => {
        if (!inputPath || inputPath === "~") {
            return "/home/student";
        }
        if (inputPath.startsWith("/")) {
            return inputPath.replace(/\/$/, "");
        }
        if (inputPath === "..") {
            if (currentDir === "/home/student") {
                return currentDir;
            }
            return currentDir.split("/").slice(0, -1).join("/");
        }
        return `${currentDir}/${inputPath}`.replace(/\/$/, "");
    };

    const handleCd = (target) => {
        const nextPath = resolvePath(target);
        if (fileSystem[nextPath]) {
            currentDir = nextPath;
            setPrompt();
        } else {
            printLine(`cd: ${target}: No such file or directory`, "error-line");
        }
    };

    const handleMkdir = (name) => {
        if (!name) {
            printLine("mkdir: missing folder name", "error-line");
            return;
        }
        const node = fileSystem[currentDir];
        if (node.dirs.includes(name) || node.files[name]) {
            printLine(`mkdir: cannot create directory '${name}': File exists`, "error-line");
            return;
        }
        node.dirs.push(name);
        const newPath = `${currentDir}/${name}`;
        fileSystem[newPath] = { dirs: [], files: {} };
    };

    const handleTouch = (name) => {
        if (!name) {
            printLine("touch: missing file name", "error-line");
            return;
        }
        const node = fileSystem[currentDir];
        if (!node.files[name]) {
            node.files[name] = "";
        }
    };

    const handleCat = (name) => {
        if (!name) {
            printLine("cat: missing file name", "error-line");
            return;
        }
        const node = fileSystem[currentDir];
        if (node.files[name] !== undefined) {
            printLine(node.files[name] || "(empty file)");
            return;
        }
        printLine(`cat: ${name}: No such file`, "error-line");
    };

    const handleWrite = (name, content) => {
        if (!name) {
            printLine("write: missing file name", "error-line");
            return;
        }
        const node = fileSystem[currentDir];
        if (node.files[name] === undefined) {
            printLine(`write: ${name}: No such file`, "error-line");
            return;
        }
        node.files[name] = content || "";
        printLine(`write: updated ${name}`);
    };

    const handleHelp = () => {
        printLine(`Available commands: ${commands.join(", ")}`);
    };

    const handleClear = () => {
        terminalBody.innerHTML = "";
    };

    const handleCommand = (input) => {
        const trimmed = input.trim();
        if (!trimmed) {
            return;
        }

        showCommand(trimmed);

        const [command, ...args] = trimmed.split(" ");
        const argument = args.join(" ");

        switch (command) {
            case "pwd":
                handlePwd();
                break;
            case "ls":
                handleLs();
                break;
            case "cd":
                handleCd(argument);
                break;
            case "mkdir":
                handleMkdir(argument);
                break;
            case "touch":
                handleTouch(argument);
                break;
            case "cat":
                handleCat(argument);
                break;
            case "write": {
                const [fileName, ...contentParts] = args;
                const content = contentParts.join(" ");
                handleWrite(fileName, content);
                break;
            }
            case "clear":
                handleClear();
                break;
            case "help":
                handleHelp();
                break;
            default:
                printLine(`${command}: command not found. Type 'help' to see commands.`, "error-line");
        }
    };

    terminalInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            const value = terminalInput.value;
            terminalInput.value = "";
            handleCommand(value);
        }
    });

    setPrompt();
    terminalInput.focus();
});
