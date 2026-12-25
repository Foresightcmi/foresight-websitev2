<#
.SYNOPSIS
  Registers the "Foresight_Postcard_Mailer_Weekly" Windows Task Scheduler task (DISABLED).

.DESCRIPTION
  Mondays 10:00 AM, current user, no admin rights needed. Runs:
    node scripts/postcard-mailer.mjs --live
  with POSTCARD_MAX_PER_RUN=50 and POSTCARD_LIVE_APPROVED=yes set only for that process.
  The task is created DISABLED. Enable it only after the owner approves recurring paid mail:
    Enable-ScheduledTask -TaskName Foresight_Postcard_Mailer_Weekly
  The monthly cap (POSTCARD_MONTHLY_CAP, default 200) still applies inside the script.
  Output is appended to data\private\postcard-mailer-task.log.
#>
[CmdletBinding()]
param(
  [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
  [string]$TaskName = 'Foresight_Postcard_Mailer_Weekly',
  [int]$MaxPerRun = 50
)

$ErrorActionPreference = 'Stop'

$node = (Get-Command node -ErrorAction Stop).Source
$logFile = Join-Path $RepoRoot 'data\private\postcard-mailer-task.log'

# cmd /c keeps the env vars scoped to this one run; nothing is written to the user environment.
$inner = "cd /d `"$RepoRoot`" && set POSTCARD_MAX_PER_RUN=$MaxPerRun&& set POSTCARD_LIVE_APPROVED=yes&& `"$node`" scripts/postcard-mailer.mjs --live >> `"$logFile`" 2>&1"
$action = New-ScheduledTaskAction -Execute 'cmd.exe' -Argument "/c $inner" -WorkingDirectory $RepoRoot
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At '10:00AM'
$userId = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $userId -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Hours 1) -MultipleInstances IgnoreNew -Disable

$task = New-ScheduledTask -Action $action -Trigger $trigger -Principal $principal -Settings $settings `
  -Description 'Foresight 11-month warranty postcards via Lob (live, paid). Created disabled; enable only with owner approval.'

Register-ScheduledTask -TaskName $TaskName -InputObject $task -Force | Out-Null
Disable-ScheduledTask -TaskName $TaskName | Out-Null

$state = (Get-ScheduledTask -TaskName $TaskName).State
Write-Host "Registered '$TaskName' (state: $state). Runs Mondays 10:00 AM as $userId, max $MaxPerRun cards per run."
Write-Host "Enable later with: Enable-ScheduledTask -TaskName $TaskName"
