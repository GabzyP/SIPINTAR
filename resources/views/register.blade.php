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
        /* Dark overlay for the whole page */
        body::before {
            content: '';
            position: absolute;
            top: 0; right: 0; bottom: 0; left: 0;
            background: rgba(0, 0, 0, 0.5); /* Slightly darker for better contrast */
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
            padding: 30px 32px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            max-height: 90vh;
            overflow-y: auto;
        }
        .login-logo {
            margin-bottom: 20px;
            text-align: center;
        }
        .login-logo img {
            max-height: 42px;
            width: auto;
        }
        .form-group {
            margin-bottom: 16px;
        }
        .form-label {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
        }
        .form-input-wrapper {
            position: relative;
        }
        .form-input {
            width: 100%;
            padding: 10px 16px;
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
        .form-input::placeholder {
            color: #9ca3af;
        }
        .password-toggle {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: #9ca3af;
            cursor: pointer;
            padding: 4px;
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
        .form-links {
            margin-top: 24px;
            text-align: center;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .form-links a {
            color: #3b82f6; /* Blue text */
            text-decoration: none;
            font-size: 13px;
            font-weight: 500;
        }
        .form-links a:hover {
            text-decoration: underline;
        }
        .form-links .register-link {
            color: #6b7280;
        }
        .form-links .register-link span {
            color: #3b82f6;
            font-weight: 600;
        }

        /* Mobile Responsive */
        @media (max-width: 900px) {
            .left-section {
                display: none;
            }
            .right-section {
                width: 100%;
                padding: 20px;
            }
            .login-card {
                padding: 24px 20px;
            }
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

        <!-- Right Section: Login Form -->
        <div class="right-section">
            <div class="login-card">
                <div class="login-logo">
                    <!-- White ADPIM logo as requested -->
                    <img src="/images/adpim-logo-light.png" alt="ADPIM Logo">
                </div>

                @if ($errors->any())
                <div class="error-message">
                    @foreach ($errors->all() as $error)
                        <div>{{ $error }}</div>
                    @endforeach
                </div>
                @endif

                <form method="POST" action="/register">
                    @csrf
                    
                    <div class="form-group">
                        <label class="form-label">Nama Lengkap</label>
                        <input type="text" name="name" class="form-input" placeholder="Masukkan Nama Anda" value="{{ old('name') }}" required autofocus>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" name="email" class="form-input" placeholder="Masukkan Email" value="{{ old('email') }}" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <div class="form-input-wrapper">
                            <input type="password" name="password" id="password" class="form-input" placeholder="Buat Password" required>
                            <button type="button" class="password-toggle" id="toggle-password">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Konfirmasi Password</label>
                        <div class="form-input-wrapper">
                            <input type="password" name="password_confirmation" id="password_confirmation" class="form-input" placeholder="Ulangi Password" required>
                            <button type="button" class="password-toggle" id="toggle-password-confirm">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                        </div>
                    </div>

                    <button type="submit" class="login-btn">
                        <span>Daftar Akun</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </button>
                    
                    <div class="form-links">
                        <a href="/login" class="register-link">Sudah punya akun? <span>Masuk di sini</span></a>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        function setupToggle(inputId, btnId) {
            const toggleBtn = document.getElementById(btnId);
            const passInput = document.getElementById(inputId);
            
            toggleBtn.addEventListener('click', () => {
                if (passInput.type === 'password') {
                    passInput.type = 'text';
                    toggleBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
                } else {
                    passInput.type = 'password';
                    toggleBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
                }
            });
        }

        setupToggle('password', 'toggle-password');
        setupToggle('password_confirmation', 'toggle-password-confirm');
    </script>
</body>
</html>
