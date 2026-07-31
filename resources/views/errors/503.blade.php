<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SIPINTAR ADPIM</title>
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}?v=2">
    <link rel="icon" type="image/png" href="{{ asset('images/favicon.png') }}?v=2">
    <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}?v=2">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}?v=2">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: #f2f2f2;
            color: #334155;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .wrapper {
            max-width: 960px;
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
        }
        .img-container {
            width: 100%;
            max-width: 860px;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
            margin-bottom: 24px;
            background: #ffffff;
        }
        .img-container img {
            width: 100%;
            height: auto;
            display: block;
        }
        .control-bar {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
        }
        .btn-reload {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #2563eb;
            color: #ffffff;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.2s ease;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        }
        .btn-reload:hover {
            background: #1d4ed8;
            transform: translateY(-1px);
        }
        .timer-text {
            font-size: 12px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="img-container">
            <img src="/images/maintenance.png" alt="This Site is under Maintenance">
        </div>
        <div class="control-bar">
            <div class="timer-text">
                Otomatis memuat ulang dalam <span id="timer">30</span> detik
            </div>
        </div>
    </div>

    <script>
        let seconds = 30;
        const timerEl = document.getElementById('timer');
        setInterval(() => {
            seconds--;
            if (seconds <= 0) {
                location.reload();
            } else {
                timerEl.innerText = seconds;
            }
        }, 1000);
    </script>
</body>
</html>
