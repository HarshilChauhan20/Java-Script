document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('show-login');
    const signupBtn = document.getElementById('show-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    function showForm(formToShow, formToHide) {
        formToHide.classList.remove('active');
        // A short delay to allow the removal of the 'active' class to start the transition.
        setTimeout(() => {
            formToShow.classList.add('active');
        }, 100);
    }

    loginBtn.addEventListener('click', () => {
        showForm(loginForm, signupForm);
    });

    signupBtn.addEventListener('click', () => {
        showForm(signupForm, loginForm);
    });
});
