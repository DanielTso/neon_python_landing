# Charm VHS demo tape for pyagent (neon_python_landing)
# Run with: vhs demo.tape

Output demo.gif
Output demo.mp4

Set Shell "bash"
Set FontFamily "JetBrains Mono"
Set FontSize 15
Set Width 1120
Set Height 680
Set Padding 24
Set Margin 16
Set MarginFill "#181a1e"
Set BorderRadius 10
Set WindowBar Colorful
Set TypingSpeed 40ms
Set Theme { "name": "Hallmark Console", "black": "#1d1f23", "red": "#e07060", "green": "#6dc28a", "yellow": "#e5b95c", "blue": "#7fa9e8", "magenta": "#b89ce8", "cyan": "#7bc7d4", "white": "#f0f1f3", "brightBlack": "#5c626e", "brightRed": "#eb8a7c", "brightGreen": "#89d4a2", "brightYellow": "#f0ca75", "brightBlue": "#9bc0f2", "brightMagenta": "#ccb6f2", "brightCyan": "#9ad8e3", "brightWhite": "#ffffff", "background": "#25272b", "foreground": "#f0f1f3", "selectionBackground": "#423a28", "cursor": "#e5b95c" }

Hide
Type "clear"
Enter
Show

Sleep 400ms
Type "# pyagent — Python AI-Agent Developer Landing Page"
Enter
Sleep 600ms

Type "ls -1 src/components"
Enter
Sleep 1200ms

Type "npx tsc --noEmit"
Enter
Sleep 1800ms

Type "npm run build"
Enter
Sleep 3200ms

Type "curl -sI https://neon-python-landing.webdeveloperarizona.workers.dev | head -n 5"
Enter
Sleep 2400ms

Type "# Live at https://neon-python-landing.webdeveloperarizona.workers.dev"
Enter
Sleep 2500ms
