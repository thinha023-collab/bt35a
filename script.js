"use strict";

const form = document.getElementById("registerForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const agreeTermsInput = document.getElementById("agreeTerms");
const togglePasswordBtn = document.getElementById("togglePassword");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const termsError = document.getElementById("termsError");
const successBox = document.getElementById("successBox");

const STORAGE_KEY = "registered_users_bt35a";
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function setFieldError(input, errorElement, message) {
    errorElement.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
}

function validateForm() {
    let isValid = true;
    const name = fullNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (name.length < 2) {
        setFieldError(fullNameInput, nameError, "Vui lòng nhập họ tên (ít nhất 2 ký tự).");
        isValid = false;
    } else {
        setFieldError(fullNameInput, nameError, "");
    }

    if (!emailRegex.test(email)) {
        setFieldError(emailInput, emailError, "Vui lòng nhập địa chỉ email hợp lệ.");
        isValid = false;
    } else {
        setFieldError(emailInput, emailError, "");
    }

    if (!passwordRegex.test(password)) {
        setFieldError(
            passwordInput,
            passwordError,
            "Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số."
        );
        isValid = false;
    } else {
        setFieldError(passwordInput, passwordError, "");
    }

    termsError.textContent = agreeTermsInput.checked
        ? ""
        : "Bạn cần đồng ý với điều khoản để đăng ký.";
    agreeTermsInput.setAttribute("aria-invalid", String(!agreeTermsInput.checked));
    return isValid && agreeTermsInput.checked;
}

function saveUser(userRecord) {
    let users = [];
    const existingData = localStorage.getItem(STORAGE_KEY);

    if (existingData !== null) {
        users = JSON.parse(existingData);
        if (!Array.isArray(users)) {
            throw new Error("Dữ liệu đăng ký hiện có không đúng định dạng.");
        }
    }

    users.push(userRecord);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

togglePasswordBtn.addEventListener("click", () => {
    const shouldShow = passwordInput.type === "password";
    passwordInput.type = shouldShow ? "text" : "password";
    togglePasswordBtn.textContent = shouldShow ? "Ẩn" : "Hiện";
    togglePasswordBtn.setAttribute("aria-pressed", String(shouldShow));
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    successBox.classList.add("hidden");
    successBox.textContent = "";

    if (!validateForm()) {
        return;
    }

    const userRecord = {
        fullName: fullNameInput.value.trim(),
        email: emailInput.value.trim().toLowerCase(),
        agreedTerms: true,
        createdAt: new Date().toISOString()
    };

    try {
        saveUser(userRecord);
    } catch (error) {
        console.error("Không thể lưu dữ liệu đăng ký:", error);
        termsError.textContent = "Không lưu được dữ liệu. Vui lòng kiểm tra LocalStorage của trình duyệt.";
        return;
    }

    successBox.textContent = `Đăng ký thành công cho ${userRecord.email}. Thông tin đã được lưu trên trình duyệt.`;
    successBox.classList.remove("hidden");
    form.reset();
    passwordInput.type = "password";
    togglePasswordBtn.textContent = "Hiện";
    togglePasswordBtn.setAttribute("aria-pressed", "false");
});
