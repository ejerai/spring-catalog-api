const LOGIN_URL = 'http://localhost:8080/api/auth/login';

document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const loginData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value
    };

    fetch(LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Username atau password salah!');
        return response.json();
    })
    .then(data => {
        localStorage.setItem('jwtToken', data.token);
        window.location.href = 'index.html';
    })
    .catch(err => {
        const alertBox = document.getElementById('errorAlert');
        alertBox.innerText = err.message;
        alertBox.classList.remove('d-none');
    });
});