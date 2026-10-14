<#
.SYNOPSIS
    Configura y programa el Cronjob semanal en Windows 11 (Task Scheduler)
    para la automatización de búsqueda de empleo y adaptación ATS de Andrés Eduardo Brochero.
#>

param(
    [string]$TaskName = "JobHunterAutomationAndres",
    [string]$DayOfWeek = "Monday",
    [string]$Time = "08:00am",
    [switch]$RunNow,
    [switch]$Remove
)

$ProjectPath = "C:\Users\User\Documents\proyects\job-hunter-automation"
$NodeExe = (Get-Command node -ErrorAction SilentlyContinue).Source

if (-not $NodeExe) {
    Write-Error "No se encontró el ejecutable de Node.js en el sistema."
    exit 1
}

# Si el usuario solicitó eliminar la tarea programada
if ($Remove) {
    Write-Host "🗑️ Eliminando tarea programada: $TaskName..." -ForegroundColor Yellow
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName "JobHunterAutomationSergio" -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "✅ Tarea eliminada correctamente." -ForegroundColor Green
    exit 0
}

# Si el usuario solicitó ejecutarla de inmediato
if ($RunNow) {
    Write-Host "🚀 Ejecutando tarea ahora mismo: $TaskName..." -ForegroundColor Cyan
    Start-ScheduledTask -TaskName $TaskName
    Write-Host "✅ Tarea disparada en segundo plano. Monitorea la carpeta output/." -ForegroundColor Green
    exit 0
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "⏰ CONFIGURADOR DE CRONJOB EN WINDOWS 11" -ForegroundColor Cyan
Write-Host "   Candidato: Andrés Eduardo Brochero" -ForegroundColor Cyan
Write-Host "   Tarea: $TaskName" -ForegroundColor Cyan
Write-Host "   Frecuencia: Cada $DayOfWeek a las $Time" -ForegroundColor Cyan
Write-Host "   Ruta: $ProjectPath" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Definir la acción (Ejecutar node run.js dentro de la carpeta del proyecto)
$Argument = "`"$ProjectPath\run.js`""
$Action = New-ScheduledTaskAction `
    -Execute $NodeExe `
    -Argument $Argument `
    -WorkingDirectory $ProjectPath

# 2. Definir el disparador semanal
$Trigger = New-ScheduledTaskTrigger `
    -Weekly `
    -DaysOfWeek $DayOfWeek `
    -At $Time

# 3. Configuraciones avanzadas
$Settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -ExecutionTimeLimit (New-TimeSpan -Hours 2)

# 4. Registrar la tarea en Windows 11
try {
    # Limpiar tareas previas
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName "JobHunterAutomationSergio" -Confirm:$false -ErrorAction SilentlyContinue
    
    Register-ScheduledTask `
        -TaskName $TaskName `
        -Action $Action `
        -Trigger $Trigger `
        -Settings $Settings `
        -Description "Cronjob semanal que busca ofertas Senior Frontend/Fullstack, filtra con Gemini y genera CV ATS adaptados para Andrés Eduardo Brochero." | Out-Null

    Write-Host "`n✅ ¡Tarea programada exitosamente en el Programador de Tareas de Windows 11!" -ForegroundColor Green
    Write-Host "   Próxima ejecución: Todos los $DayOfWeek a las $Time" -ForegroundColor Gray
    Write-Host "`nComandos útiles:" -ForegroundColor Yellow
    Write-Host "  - Para probarla inmediatamente: .\setup-cronjob.ps1 -RunNow" -ForegroundColor White
    Write-Host "  - Para ver su estado en PowerShell: Get-ScheduledTask -TaskName $TaskName" -ForegroundColor White
    Write-Host "  - Para eliminarla:               .\setup-cronjob.ps1 -Remove" -ForegroundColor White
}
catch {
    Write-Error "Error al registrar la tarea: $_"
}
