$t = gh auth token --user Gowtham-Raj-Dev
$f = 'd:\Gowtham\My-Live-Websites\three-d-designs-files'
$url = "https://x-access-token:$t@github.com/Gowtham-Raj-Dev/3d-designs-files.git"
Set-Location $f
$lists = "$env:TEMP\parts-3dfiles.txt"
function Send-Part($name) {
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -q -m "Add $name"; if ($LASTEXITCODE -ne 0) { "COMMIT FAILED $name"; exit 1 } }
  foreach ($try in 1..12) {
    git -c credential.helper= push -q $url main
    if ($LASTEXITCODE -eq 0) { "$(Get-Date -Format HH:mm:ss) pushed $name"; return }
    Start-Sleep 10
  }
  "PUSH FAILED $name"; exit 1
}
git add -- .nojekyll index.html robots.txt README.md MIT-LICENSES.txt LICENSE-CC-BY-4.0.txt
Send-Part 'licences and readme'
foreach ($dir in 'flags', 'icons', 'haven', 'furniture') {
  # Files that are not in the repo yet, so a second run goes on where the first stopped.
  $todo = @(git ls-files --others -- $dir)
  $list = @(); $size = 0; $n = 1
  for ($i = 0; $i -lt $todo.Count; $i++) {
    $list += $todo[$i]; $size += (Get-Item -LiteralPath (Join-Path $f $todo[$i])).Length
    if ($size -gt 6MB -or $i -eq $todo.Count - 1) {
      [IO.File]::WriteAllLines($lists, $list)
      git add "--pathspec-from-file=$lists"
      Send-Part "$dir part $n"; $list = @(); $size = 0; $n++
    }
  }
}
git update-ref refs/remotes/origin/main HEAD
"left over: $(@(git status --porcelain).Count)"
"tracked: $(@(git ls-files).Count)"
'ALL DONE'
