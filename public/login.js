
// Email validation pattern
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;



// Show or hide password
document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const showing = input.type === "text";

    input.type = showing ? "password" : "text";
    button.textContent = showing ? "Show" : "Hide";
  });
});



// Show input field errors
function showError(id, message) {
  const element = document.getElementById(id);
  if (element) element.textContent = message || "";
}



// Show success or error message
function showMessage(message, isError = false) {
  const box = document.getElementById("formMessage");
  if (!box) return;
  box.textContent = message;
  box.className = `form-message ${isError ? "error" : "success"}`;
}



// ================= LOGIN FORM =================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;



    // Validate email and password
    showError(
      "emailError",
      !email ? "Email is required." :
      !emailPattern.test(email) ? "Enter a valid email." : ""
    );

    showError(
      "passwordError",
      !password ? "Password is required." : ""
    );

    if (!email || !emailPattern.test(email) || !password) return;

    const button = document.getElementById("loginButton");
    button.disabled = true;
    button.textContent = "Signing in...";

    try {


      // Send login details to backend
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);



      // Save email for next login
      if (document.getElementById("remember").checked) {
        localStorage.setItem("growthRememberEmail", email);
      } else {
        localStorage.removeItem("growthRememberEmail");
      }



      // Redirect to dashboard
      showMessage("Login successful! Opening your dashboard...");
      window.location.href = "dashboard.html";

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      button.disabled = false;
      button.innerHTML = 'Sign In <span>→</span>';
    }
  });



  // Get saved email from browser
  const remembered = localStorage.getItem("growthRememberEmail");

  if (remembered) {
    document.getElementById("email").value = remembered;
    document.getElementById("remember").checked = true;
  }



  // Handle forgot password click
  document.getElementById("forgotLink").addEventListener("click", event => {
    event.preventDefault();

    showMessage(
      "For this class demo, use the password you created during signup. Password reset is not enabled.",
      true
    );
  });
};



// ================= SIGNUP FORM =================

const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;



    // Validate all signup details
    showError(
      "nameError",
      name.length < 2 ? "Enter your name (at least 2 characters)." : ""
    );

    showError(
      "emailError",
      !emailPattern.test(email) ? "Enter a valid email address." : ""
    );

    showError(
      "passwordError",
      password.length < 8 ? "Password must be at least 8 characters." : ""
    );

    showError(
      "confirmPasswordError",
      password !== confirmPassword ? "Passwords do not match." : ""
    );

    if (
      name.length < 2 ||
      !emailPattern.test(email) ||
      password.length < 8 ||
      password !== confirmPassword
    ) return;

    const button = document.getElementById("signupButton");
    button.disabled = true;
    button.textContent = "Creating account...";

    try {


      // Send signup details to backend
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);



      // Redirect to dashboard after signup
      showMessage("Account created! Opening your dashboard...");
      window.location.href = "dashboard.html";

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      button.disabled = false;
      button.innerHTML = 'Create Account <span>→</span>';
    }
  });
}
