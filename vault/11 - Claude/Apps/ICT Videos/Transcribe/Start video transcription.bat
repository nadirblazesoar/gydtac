@echo off
chcp 65001 >nul
title Dr.krem - ICT video transcription
cd /d "%~dp0"
echo.
echo  === Dr.krem: ICT videos transcription (for Claude's Video Notes) ===
echo  Videos -^> 05 - ICT Videos
echo  Text   -^> 11 - Claude\Video Notes\_Transcripts
echo  Safe to close any time, it continues where it stopped.
echo.
where py >nul 2>nul && (set PY=py -3) || (where python >nul 2>nul && (set PY=python) || (
  echo  Python is not installed. Install it with:
  echo     winget install -e --id Python.Python.3.12
  pause & exit /b 1))
%PY% -m pip install --quiet --upgrade faster-whisper "av<14"
nvidia-smi >nul 2>nul && %PY% -m pip install --quiet nvidia-cublas-cu12 "nvidia-cudnn-cu12==9.*"
echo.
%PY% transcribe_videos.py
echo.
pause
