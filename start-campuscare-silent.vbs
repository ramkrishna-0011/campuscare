' CampusCare Silent Background Launcher
' Starts Spring Boot (port 8080) & Next.js (port 3000) hidden, then opens browser

Option Explicit
Dim WshShell, fso, scriptPath, oExec1, oExec2, out1, out2

Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptPath = fso.GetParentFolderName(WScript.ScriptFullName)

' 1. Check Spring Boot (port 8080)
Set oExec1 = WshShell.Exec("cmd /c netstat -aon | findstr :8080 | findstr LISTENING")
Do While oExec1.Status = 0
    WScript.Sleep 100
Loop
out1 = oExec1.StdOut.ReadAll()

If InStr(out1, "LISTENING") = 0 Then
    WshShell.CurrentDirectory = scriptPath & "\campuscare-backend"
    WshShell.Run """C:\Program Files\Java\jdk-25\bin\java.exe"" -jar target\campuscare-backend-1.0.0.jar", 0, False
    WScript.Sleep 3500
End If

' 2. Check Next.js (port 3000)
Set oExec2 = WshShell.Exec("cmd /c netstat -aon | findstr :3000 | findstr LISTENING")
Do While oExec2.Status = 0
    WScript.Sleep 100
Loop
out2 = oExec2.StdOut.ReadAll()

If InStr(out2, "LISTENING") = 0 Then
    WshShell.CurrentDirectory = scriptPath & "\campuscare-frontend"
    WshShell.Run "cmd /c npm run start", 0, False
    WScript.Sleep 2500
End If

' Open Browser
WshShell.Run "http://localhost:3000"
