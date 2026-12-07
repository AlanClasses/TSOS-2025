"use strict";
/* ------------
   Shell.ts

   The OS Shell - The "command line interface" (CLI) for the console.

    Note: While fun and learning are the primary goals of all enrichment center activities,
          serious injuries may occur when trying to write your own Operating System.
   ------------ */
// TODO: Write a base class / prototype for system services and let Shell inherit from it.
var TSOS;
(function (TSOS) {
    class Shell {
        // Properties
        promptStr = ">";
        statusStr = "welcome";
        commandList = [];
        curses = "[fuck],[shit],[bitch],[phag],[pbpxfhpxre],[zbgureshpxre],[gvgf]";
        apologies = "[sorry]";
        constructor() {
        }
        init() {
            var sc;
            //
            // Load the command list.
            // ver
            sc = new TSOS.ShellCommand(this.shellVer, "ver", "- Displays the current version data.");
            this.commandList[this.commandList.length] = sc;
            // help
            sc = new TSOS.ShellCommand(this.shellHelp, "help", "- This is the help command");
            this.commandList[this.commandList.length] = sc;
            // shutdown
            sc = new TSOS.ShellCommand(this.shellShutdown, "shutdown", "- Shuts down the virtual OS but leaves the underlying host / hardware simulation running.");
            this.commandList[this.commandList.length] = sc;
            // cls
            sc = new TSOS.ShellCommand(this.shellCls, "cls", "- Clears the screen and resets the cursor position.");
            this.commandList[this.commandList.length] = sc;
            // man <topic>
            sc = new TSOS.ShellCommand(this.shellMan, "man", "<topic> - Displays the MANual page for <topic>.");
            this.commandList[this.commandList.length] = sc;
            // trace <on | off>
            sc = new TSOS.ShellCommand(this.shellTrace, "trace", "<on | off> - Turns the OS trace on or off.");
            this.commandList[this.commandList.length] = sc;
            // rot13 <string>
            sc = new TSOS.ShellCommand(this.shellRot13, "rot13", "<string> - Does rot13 obfuscation on <string>.");
            this.commandList[this.commandList.length] = sc;
            // prompt <string>
            sc = new TSOS.ShellCommand(this.shellPrompt, "prompt", "<string> - Sets the prompt.");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellDate, "date", "- tells the current date and time");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellWhereami, "whereami", "- tells you where you are");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellStatus, "status", "- changes the status");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellcid, "cid", "- Magic Color ID tool (use WUBRG)");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellload, "load", "- load program");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellrun, "run", "- run program");
            this.commandList[this.commandList.length] = sc;
            sc = new TSOS.ShellCommand(this.shellvalidate, "validate", "- validate current program input");
            this.commandList[this.commandList.length] = sc;
            // ps  - list the running processes and their IDs
            // kill <id> - kills the specified process id.
            // Display the initial prompt.
            this.putPrompt();
        }
        putPrompt() {
            _StdOut.putText(this.promptStr);
        }
        handleInput(buffer) {
            _Kernel.krnTrace("Shell Command~" + buffer);
            //
            // Parse the input...
            //
            var userCommand = this.parseInput(buffer);
            // ... and assign the command and args to local variables.
            var cmd = userCommand.command;
            var args = userCommand.args;
            //
            // Determine the command and execute it.
            //
            // TypeScript/JavaScript may not support associative arrays in all browsers so we have to iterate over the
            // command list in attempt to find a match. 
            // TODO: Is there a better way? Probably. Someone work it out and tell me in class.
            var index = 0;
            var found = false;
            var fn = undefined;
            while (!found && index < this.commandList.length) {
                if (this.commandList[index].command === cmd) {
                    found = true;
                    fn = this.commandList[index].func;
                }
                else {
                    ++index;
                }
            }
            if (found) {
                this.execute(fn, args); // Note that args is always supplied, though it might be empty.
            }
            else {
                // It's not found, so check for curses and apologies before declaring the command invalid.
                if (this.curses.indexOf("[" + TSOS.Utils.rot13(cmd) + "]") >= 0) { // Check for curses.
                    this.execute(this.shellCurse);
                }
                else if (this.apologies.indexOf("[" + cmd + "]") >= 0) { // Check for apologies.
                    this.execute(this.shellApology);
                }
                else { // It's just a bad command. {
                    this.execute(this.shellInvalidCommand);
                }
            }
        }
        // Note: args is an optional parameter, ergo the ? which allows TypeScript to understand that.
        execute(fn, args) {
            // We just got a command, so advance the line...
            _StdOut.advanceLine();
            // ... call the command function passing in the args with some über-cool functional programming ...
            fn(args);
            // Check to see if we need to advance the line again
            if (_StdOut.currentXPosition > 0) {
                _StdOut.advanceLine();
            }
            // ... and finally write the prompt again.
            this.putPrompt();
        }
        parseInput(buffer) {
            var retVal = new TSOS.UserCommand();
            // 1. Remove leading and trailing spaces.
            buffer = TSOS.Utils.trim(buffer);
            // 2. Lower-case it.
            buffer = buffer.toLowerCase();
            // 3. Separate on spaces so we can determine the command and command-line args, if any.
            var tempList = buffer.split(" ");
            // 4. Take the first (zeroth) element and use that as the command.
            var cmd = tempList.shift(); // Yes, you can do that to an array in JavaScript. See the Queue class.
            // 4.1 Remove any left-over spaces.
            cmd = TSOS.Utils.trim(cmd);
            // 4.2 Record it in the return value.
            retVal.command = cmd;
            // 5. Now create the args array from what's left.
            for (var i in tempList) {
                var arg = TSOS.Utils.trim(tempList[i]);
                if (arg != "") {
                    retVal.args[retVal.args.length] = tempList[i];
                }
            }
            return retVal;
        }
        //
        // Shell Command Functions. Kinda not part of Shell() class exactly, but
        // called from here, so kept here to avoid violating the law of least astonishment.
        //
        shellInvalidCommand() {
            _StdOut.putText("Invalid Command. ");
            if (_SarcasticMode) {
                _StdOut.putText("Unbelievable. You, [subject name here],");
                _StdOut.advanceLine();
                _StdOut.putText("must be the pride of [subject hometown here].");
            }
            else {
                _StdOut.putText("Type 'help' for, well... help.");
            }
        }
        shellCurse() {
            _StdOut.putText("Oh, so that's how it's going to be, eh? Fine.");
            _StdOut.advanceLine();
            _StdOut.putText("Bitch.");
            _SarcasticMode = true;
        }
        shellApology() {
            if (_SarcasticMode) {
                _StdOut.putText("I think we can put our differences behind us.");
                _StdOut.advanceLine();
                _StdOut.putText("For science . . . You monster.");
                _SarcasticMode = false;
            }
            else {
                _StdOut.putText("For what?");
            }
        }
        // Although args is unused in some of these functions, it is always provided in the 
        // actual parameter list when this function is called, so I feel like we need it.
        shellVer(args) {
            _StdOut.putText(APP_NAME + " version " + APP_VERSION);
        }
        shellHelp(args) {
            _StdOut.putText("Commands:");
            for (var i in _OsShell.commandList) {
                _StdOut.advanceLine();
                _StdOut.putText("  " + _OsShell.commandList[i].command + " " + _OsShell.commandList[i].description);
            }
        }
        shellShutdown(args) {
            _StdOut.putText("Shutting down...");
            // Call Kernel shutdown routine.
            _Kernel.krnShutdown();
            // TODO: Stop the final prompt from being displayed. If possible. Not a high priority. (Damn OCD!)
        }
        shellCls(args) {
            _StdOut.clearScreen();
            _StdOut.resetXY();
        }
        shellMan(args) {
            if (args.length > 0) {
                var topic = args[0];
                switch (topic) {
                    case "help":
                        _StdOut.putText("Help displays a list of (hopefully) valid commands.");
                        break;
                    // TODO: Make descriptive MANual page entries for the the rest of the shell commands here.
                    default:
                        _StdOut.putText("No manual entry for " + args[0] + ".");
                }
            }
            else {
                _StdOut.putText("Usage: man <topic>  Please supply a topic.");
            }
        }
        shellTrace(args) {
            if (args.length > 0) {
                var setting = args[0];
                switch (setting) {
                    case "on":
                        if (_Trace && _SarcasticMode) {
                            _StdOut.putText("Trace is already on, doofus.");
                        }
                        else {
                            _Trace = true;
                            _StdOut.putText("Trace ON");
                        }
                        break;
                    case "off":
                        _Trace = false;
                        _StdOut.putText("Trace OFF");
                        break;
                    default:
                        _StdOut.putText("Invalid arguement.  Usage: trace <on | off>.");
                }
            }
            else {
                _StdOut.putText("Usage: trace <on | off>");
            }
        }
        shellRot13(args) {
            if (args.length > 0) {
                // Requires Utils.ts for rot13() function.
                _StdOut.putText(args.join(' ') + " = '" + TSOS.Utils.rot13(args.join(' ')) + "'");
            }
            else {
                _StdOut.putText("Usage: rot13 <string>  Please supply a string.");
            }
        }
        shellPrompt(args) {
            if (args.length > 0) {
                _OsShell.promptStr = args[0];
            }
            else {
                _StdOut.putText("Usage: prompt <string>  Please supply a string.");
            }
        }
        shellDate(args) {
            const now = new Date();
            _StdOut.putText("It is " + now.toDateString() + " at " + now.toLocaleTimeString());
        }
        shellWhereami(args) {
            if (_SarcasticMode) {
                _StdOut.putText("wouldnt you like to know?");
            }
            else {
                _StdOut.putText("you are in a virtual machine, running a virtual OS, in the 'real' world.");
            }
        }
        shellStatus(args) {
            if (args.length > 0) {
                const statusElement = document.getElementById("statusDiv"); 
                
                statusElement.textContent = ("Current status: " + args);
                
            }
        }
        shellEcho(args) {
            if (args.length > 0) {
                var sentence = '';
                for (var i in args) {
                    var sentence = (sentence + args[i] + ' ');
                }
                if (_SarcasticMode) { //sarcastic echo
                    _StdOut.putText(">" + "echo " + sentence); //TODO maybe get this to print the actual prompt, but it could cause confusion
                }
                else {
                    _StdOut.putText(sentence);
                }
            }
        }
        shellcid(args) {
            if (args.length > 0) {
                var input = '';
                for (var i in args) {
                    var input = (input + args[i]);
                }
                if (input.includes("w") && input.includes("u") && input.includes("b") && input.includes("r") && input.includes("g")) {
                    _StdOut.putText("5 color");
                }
                else if (input.includes("u") && input.includes("b") && input.includes("r") && input.includes("g")) {
                    _StdOut.putText("Glint-Eye");
                } // -white
                else if (input.includes("w") && input.includes("b") && input.includes("r") && input.includes("g")) {
                    _StdOut.putText("Dune-Brood");
                } // -blue
                else if (input.includes("w") && input.includes("u") && input.includes("r") && input.includes("g")) {
                    _StdOut.putText("Ink-Treader");
                } // -black
                else if (input.includes("w") && input.includes("u") && input.includes("b") && input.includes("g")) {
                    _StdOut.putText("Witch-Maw");
                } // -red
                else if (input.includes("w") && input.includes("u") && input.includes("b") && input.includes("r")) {
                    _StdOut.putText("Yore-Tiller");
                } // -green
                else if (input.includes("g") && input.includes("b") && input.includes("u")) {
                    _StdOut.putText("Bant");
                } // 
                else if (input.includes("w") && input.includes("b") && input.includes("u")) {
                    _StdOut.putText("Esper");
                } // 
                else if (input.includes("u") && input.includes("r") && input.includes("b")) {
                    _StdOut.putText("Grixis");
                } //
                else if (input.includes("g") && input.includes("r") && input.includes("b")) {
                    _StdOut.putText("Jund");
                } //
                else if (input.includes("w") && input.includes("g") && input.includes("r")) {
                    _StdOut.putText("Naya");
                } //
                else if (input.includes("r") && input.includes("b") && input.includes("w")) {
                    _StdOut.putText("Mardu");
                } //
                else if (input.includes("u") && input.includes("g") && input.includes("r")) {
                    _StdOut.putText("Temur");
                } //
                else if (input.includes("w") && input.includes("g") && input.includes("b")) {
                    _StdOut.putText("Abzan");
                } //
                else if (input.includes("r") && input.includes("u") && input.includes("w")) {
                    _StdOut.putText("Jeskai");
                } //
                else if (input.includes("b") && input.includes("u") && input.includes("g")) {
                    _StdOut.putText("Sultai");
                } //
                else if (input.includes("w") && input.includes("u")) {
                    _StdOut.putText("Azorious");
                } //
                else if (input.includes("w") && input.includes("r")) {
                    _StdOut.putText("Boros");
                } //
                else if (input.includes("b") && input.includes("u")) {
                    _StdOut.putText("Dimir");
                } //
                else if (input.includes("g") && input.includes("r")) {
                    _StdOut.putText("Gruul");
                } //
                else if (input.includes("b") && input.includes("r")) {
                    _StdOut.putText("izzet");
                } //
                else if (input.includes("w") && input.includes("b")) {
                    _StdOut.putText("Orzhov");
                } //
                else if (input.includes("b") && input.includes("r")) {
                    _StdOut.putText("Rakdos");
                } //
                else if (input.includes("w") && input.includes("g")) {
                    _StdOut.putText("Selesnya");
                } //
                else if (input.includes("u") && input.includes("g")) {
                    _StdOut.putText("Simic");
                } //
                else
                    _StdOut.putText("unknown color id");
            }
            else {
                _StdOut.putText("invalid arguement");
            }
        }
        shellvalidate() {
            var usercode = document.getElementById("taProgramInput").value;
            _StdOut.putText(usercode);
        }
        getCommandList() {
            return this.commandList;
        }
        shellrun() {
        }
        shellload() {
            //get the data from the div with the userprogram in it 
            var program = document.getElementById("taProgramInput").value;
            console.log(program);
            if (program.match(/^[a-fA-F0-9\s]+$/)){ // stole this from elsewhere, but it looks like a grep command parameter to search for only valid hex codes so im guessing thats what it does
            
            console.log("program is valid hex only")
            _StdOut.putText("loaded");
            }
            else{
                _StdOut.putText("invalid program, Make sure you only input hex codes and spaces betwween.");
            }


        }
    }
    TSOS.Shell = Shell;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=shell.js.map