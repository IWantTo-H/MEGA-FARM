function showLoginForm() {
  document.getElementById("login-overlay").classList.add("show");
}

function hideLoginForm() {
  document.getElementById("login-overlay").classList.remove("show");
}

function checkCredentials() {
  var login = document.getElementById("login").value;
  var password = document.getElementById("password").value;

  if (login === "1" && password === "1") {
    window.location.href = "protected.html";
    hideLoginForm();
  } else {
    alert("Неверный логин или пароль!");
  }
}

function scrollToSection(sectionId) {
  var section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  } else {
    console.error('Секция с ID "' + sectionId + '" не найдена.');
  }
}


