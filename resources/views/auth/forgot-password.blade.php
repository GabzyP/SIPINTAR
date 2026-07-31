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
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            display: flex;
            background-color: #f3f4f6;
            background-image: url('/images/bg-gubernur.jpg');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            position: relative;
        }
        body::before {
            content: '';
            position: absolute;
            top: 0; right: 0; bottom: 0; left: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 1;
        }
        .main-container {
            position: relative;
            z-index: 2;
            display: flex;
            width: 100%;
            height: 100vh;
            justify-content: center;
            align-items: center;
            gap: 8%;
            padding: 20px;
        }
        .left-section {
            max-width: 500px;
            color: #ffffff;
        }
        .left-content h1 {
            font-size: 38px;
            font-weight: 700;
            margin-bottom: 20px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.5);
            line-height: 1.2;
        }
        .left-content p {
            font-size: 17px;
            line-height: 1.6;
            text-shadow: 0 2px 4px rgba(0,0,0,0.5);
            font-weight: 400;
            color: rgba(255, 255, 255, 0.9);
        }
        
        .right-section {
            width: 100%;
            max-width: 440px;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .login-card {
            background: #ffffff;
            width: 100%;
            border-radius: 12px;
            padding: 40px 32px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }
        .login-logo {
            margin-bottom: 30px;
            text-align: center;
        }
        .login-logo img {
            max-height: 42px;
            width: auto;
        }
        .form-group {
            margin-bottom: 20px;
        }
        .form-label {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
        }
        .form-input {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            font-size: 14px;
            color: #1f2937;
            font-family: 'Inter', sans-serif;
            outline: none;
            transition: all 0.2s;
        }
        .form-input:focus {
            border-color: #10b981;
            box-shadow: 0 0 0 3px rgba(16,185,129,0.15);
        }
        .login-btn {
            width: 100%;
            padding: 12px;
            background-color: #10b981;
            color: #ffffff;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 8px;
            transition: background-color 0.2s;
            margin-top: 10px;
        }
        .login-btn span {
            margin-right: auto;
            margin-left: auto;
        }
        .login-btn:hover {
            background-color: #059669;
        }
        .error-message {
            background: #fee2e2;
            border: 1px solid #f87171;
            color: #b91c1c;
            padding: 10px 14px;
            border-radius: 8px;
            font-size: 13px;
            margin-bottom: 20px;
        }
        .success-message {
            background: #d1fae5;
            border: 1px solid #34d399;
            color: #065f46;
            padding: 10px 14px;
            border-radius: 8px;
            font-size: 13px;
            margin-bottom: 20px;
        }
        
        .form-links {
            margin-top: 24px;
            text-align: center;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .form-links a {
            color: #3b82f6;
            text-decoration: none;
            font-size: 13px;
            font-weight: 500;
        }
        .form-links a:hover {
            text-decoration: underline;
        }
        .instruction-text {
            font-size: 14px;
            color: #4b5563;
            margin-bottom: 20px;
            line-height: 1.5;
            text-align: center;
        }

        @media (max-width: 900px) {
            .left-section { display: none; }
            .right-section { width: 100%; padding: 20px; }
            .login-card { padding: 30px 24px; }
        }
    </style>
</head>
<body>
    <div class="main-container">
        <!-- Left Section: Greeting -->
        <div class="left-section">
            <div class="left-content">
                <h1>Selamat Datang di SIPINTAR ADPIM</h1>
                <p>SIstem Penjadwalan KegIataN Pimpinan, NoTulen dan PenghARgaan Biro Administrasi Pimpinan Setdaprovsu</p>
            </div>
        </div>

        <!-- Right Section: Forgot Password Form -->
        <div class="right-section">
            <div class="login-card">
                <div class="login-logo">
                    <img src="/images/adpim-logo-light.png" alt="ADPIM Logo">
                </div>

                <p class="instruction-text">
                    Lupa password? Tidak masalah. Beri tahu kami alamat email anda dan kami akan mengirimkan tautan untuk mengatur ulang password anda.
                </p>

                @if (session('status'))
                <div class="success-message">
                    {{ session('status') }}
                </div>
                @endif

                @if ($errors->any())
                <div class="error-message">
                    @foreach ($errors->all() as $error)
                        <div>{{ $error }}</div>
                    @endforeach
                </div>
                @endif

                <form method="POST" action="{{ route('password.email') }}">
                    @csrf
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" name="email" class="form-input" placeholder="Masukkan Email" required autofocus>
                    </div>

                    <button type="submit" class="login-btn">
                        <span>Kirim Link Reset Password</span>
                    </button>
                    
                    <div class="form-links">
                        <a href="{{ route('login') }}">Kembali ke halaman Login</a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</body>
</html>
