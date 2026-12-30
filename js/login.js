import { adminUid } from "./admin-access.js";

const form = document.querySelector("#loginForm");
const email = document.querySelector("#loginEmail");
const password = document.querySelector("#loginPassword");
const toggle = document.querySelector("#btnTogglePassword");
const submit = document.querySelector("#btnLogin");
const reset = document.querySelector("#resetPassword");
const status = document.querySelector("#loginError");

toggle.onclick = () => {
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  toggle.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
  toggle.firstElementChild.className = visible ? "fas fa-eye-slash" : "fas fa-eye";
};

async function authenticate(recover) {
  if (submit.disabled || !email.reportValidity()) return;
  const address = email.value.trim();
  status.textContent = recover ? "Preparando el correo…" : "Verificando acceso…";
  submit.disabled = reset.disabled = true;
  try {
    const [{ auth }, sdk] = await Promise.all([
      import("./firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js"),
    ]);
    if (recover) {
      await sdk.sendPasswordResetEmail(auth, address);
      status.textContent = "Si el correo está registrado, recibirás un enlace. Revisa también el correo no deseado.";
      return;
    }
    const { user } = await sdk.signInWithEmailAndPassword(auth, address, password.value);
    password.value = "";
    if (user.uid !== adminUid) {
      await sdk.signOut(auth);
      status.textContent = "Esta cuenta no tiene acceso al panel.";
      return;
    }
    if (form.hasAttribute("data-local")) {
      const response = await fetch("/local/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken() }),
      });
      await sdk.signOut(auth);
      if (!response.ok) {
        status.textContent = "No se pudo validar la sesión local. Intenta de nuevo en un minuto.";
        return;
      }
      location.replace("/local/panel");
    }
    status.textContent = "";
  } catch (error) {
    if (recover && error.code === "auth/user-not-found") {
      status.textContent = "Si el correo está registrado, recibirás un enlace. Revisa también el correo no deseado.";
    } else if (error.code === "auth/too-many-requests") {
      status.textContent = "Demasiados intentos. Espera unos minutos.";
    } else if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(error.code)) {
      status.textContent = "Correo o contraseña incorrectos.";
    } else {
      status.textContent = "No se pudo completar la solicitud. Revisa tu conexión a Firebase e intenta de nuevo.";
    }
  } finally {
    submit.disabled = reset.disabled = false;
  }
}

form.onsubmit = event => {
  event.preventDefault();
  authenticate(false);
};
reset.onclick = () => authenticate(true);
