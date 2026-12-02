' Starts Pokemon Legend without leaving a black console window open. The game opens in its
' own window and the server stops when that window closes (see tools/play.mjs).
' If something goes wrong, the reason is in .tmp\play.log in the game folder.
Set shell = CreateObject("WScript.Shell")
Set files = CreateObject("Scripting.FileSystemObject")
root = files.GetParentFolderName(files.GetParentFolderName(WScript.ScriptFullName))
shell.CurrentDirectory = root
If Not files.FolderExists(root & "\.tmp") Then files.CreateFolder(root & "\.tmp")
shell.Run "cmd /c npm run play > "".tmp\play.log"" 2>&1", 0, False
