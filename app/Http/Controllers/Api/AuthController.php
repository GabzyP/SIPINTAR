<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function showLogin()
    {
        if (Auth::check()) {
            return redirect('/');
        }
        return view('login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            $request->session()->regenerate();
            return redirect()->intended('/');
        }

        return back()->withErrors([
            'email' => 'Email atau password salah.',
        ])->withInput($request->only('email'));
    }

    public function showRegister()
    {
        if (Auth::check()) {
            return redirect('/');
        }
        return view('register');
    }

    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $user = DB::table('users')->insertGetId([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'viewer', // Default role for self-registered users
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Auth::loginUsingId($user);
        $request->session()->regenerate();

        return redirect('/');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/login');
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:50',
            'officer_name' => 'nullable|string|max:255',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'banner' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:4096'
        ]);

        $updateData = [
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'officer_name' => $request->officer_name,
            'updated_at' => now(),
        ];

        if ($request->hasFile('avatar')) {
            // Delete old avatar if it exists
            if ($user->avatar && file_exists(public_path($user->avatar))) {
                @unlink(public_path($user->avatar));
            }

            $file = $request->file('avatar');
            $filename = time() . '_avatar_' . $file->getClientOriginalName();
            $file->move(public_path('avatars'), $filename);
            $updateData['avatar'] = '/avatars/' . $filename;
        }

        if ($request->hasFile('banner')) {
            // Delete old banner if it exists
            if ($user->banner && file_exists(public_path($user->banner))) {
                @unlink(public_path($user->banner));
            }

            $file = $request->file('banner');
            $filename = time() . '_banner_' . $file->getClientOriginalName();
            $file->move(public_path('avatars'), $filename);
            $updateData['banner'] = '/avatars/' . $filename;
        }

        DB::table('users')->where('id', $user->id)->update($updateData);

        return response()->json([
            'success' => true,
            'avatarUrl' => $updateData['avatar'] ?? $user->avatar,
            'bannerUrl' => $updateData['banner'] ?? $user->banner,
        ]);
    }
}
