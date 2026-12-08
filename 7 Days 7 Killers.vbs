' The Next Door: cift tiklayinca oyunu acar; arkada siyah pencere gorunmez.
' Oyun penceresini kapatinca her sey kapanir. Sorun olursa Oyunu-Ac.bat ile ac (hatayi gosterir).
Set kabuk = CreateObject("WScript.Shell")
klasor = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
kabuk.CurrentDirectory = klasor
kabuk.Run "cmd /c """"" & klasor & "\Oyunu-Ac.bat""""", 0, False
