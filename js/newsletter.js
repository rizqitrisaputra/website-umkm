"use strict";

const NEWSLETTER_KEY = "kopi-nusa-newsletter";

const newsletterForm = document.querySelector("#form-newsletter");
const newsletterInput = document.querySelector("#newsletter-email");
const newsletterWaInput = document.querySelector("#newsletter-wa");
const channelCheckboxes = document.querySelectorAll("input[data-channel]");

const channelError = document.querySelector("#channel-error");
const newsletterError = document.querySelector("#newsletter-error");
const newsletterWaError = document.querySelector("#newsletter-wa-error");
const newsletterStatus = document.querySelector("#newsletter-status");
const hapusNewsletterBtn = document.querySelector("#hapus-newsletter");

function getSelectedChannels() {
  return Array.from(channelCheckboxes)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);
}

function validasiNewsletter() {
  if (!newsletterInput || !newsletterWaInput) return false;

  const channels = getSelectedChannels();
  const emailDipilih = channels.includes("email");
  const waDipilih = channels.includes("whatsapp");

  let pesanChannel = "";
  if (channels.length === 0) {
    pesanChannel = "Pilih minimal satu channel kontak (Email atau WhatsApp).";
  }
  if (channelError) {
    channelError.textContent = pesanChannel;
  }

  newsletterInput.required = emailDipilih;
  newsletterInput.setCustomValidity("");
  let pesanEmail = "";

  if (newsletterInput.validity.valueMissing) {
    pesanEmail = "Alamat email wajib diisi karena channel Email dipilih.";
  } else if (newsletterInput.validity.typeMismatch) {
    pesanEmail = "Format email tidak valid (contoh: nama@email.com).";
  }

  newsletterInput.setCustomValidity(pesanEmail);
  newsletterInput.setAttribute("aria-invalid", pesanEmail ? "true" : "false");
  if (newsletterError) {
    newsletterError.textContent = pesanEmail;
  }


  newsletterWaInput.required = waDipilih;
  newsletterWaInput.setCustomValidity("");
  let pesanWa = "";

  if (newsletterWaInput.validity.valueMissing) {
    pesanWa = "Nomor WhatsApp wajib diisi karena channel WhatsApp dipilih.";
  } else if (newsletterWaInput.validity.patternMismatch) {
    pesanWa = "Nomor WhatsApp harus diawali 08 dan terdiri dari 10–13 digit angka.";
  }

  newsletterWaInput.setCustomValidity(pesanWa);
  newsletterWaInput.setAttribute("aria-invalid", pesanWa ? "true" : "false");
  if (newsletterWaError) {
    newsletterWaError.textContent = pesanWa;
  }

  return pesanChannel === "" && pesanEmail === "" && pesanWa === "";
}

function muatNewsletter() {
  if (!newsletterInput || !newsletterWaInput) return;

  try {
    const tersimpan = localStorage.getItem(NEWSLETTER_KEY);
    if (!tersimpan) return;

    const data = JSON.parse(tersimpan);

    if (Array.isArray(data.channels)) {
      channelCheckboxes.forEach((cb) => {
        cb.checked = data.channels.includes(cb.value);
      });
    }

    if (typeof data.email === "string") {
      newsletterInput.value = data.email;
    }

    if (typeof data.whatsapp === "string") {
      newsletterWaInput.value = data.whatsapp;
    }

    if (newsletterStatus && Array.isArray(data.channels) && data.channels.length > 0) {
      newsletterStatus.textContent = `Preferensi channel tersimpan: ${data.channels.join(" & ")}.`;
      newsletterStatus.classList.add("success");
    }
  } catch (error) {
    console.warn("Data preferensi channel di localStorage tidak valid.", error);
    localStorage.removeItem(NEWSLETTER_KEY);
  }
}

if (newsletterForm && newsletterInput && newsletterWaInput) {
  channelCheckboxes.forEach((cb) => {
    cb.addEventListener("change", validasiNewsletter);
  });
  newsletterInput.addEventListener("blur", validasiNewsletter);
  newsletterWaInput.addEventListener("blur", validasiNewsletter);

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validasiNewsletter() || !newsletterForm.checkValidity()) {
      if (newsletterStatus) {
        newsletterStatus.textContent = "Periksa kembali pilihan channel dan kolom yang ditandai merah.";
        newsletterStatus.classList.remove("success");
      }
      newsletterForm.querySelector(":invalid")?.focus();
      return;
    }

    const payload = {
      channels: getSelectedChannels(),
      email: newsletterInput.value.trim(),
      whatsapp: newsletterWaInput.value.trim(),
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(payload));

    if (newsletterStatus) {
      newsletterStatus.textContent = `Preferensi (${payload.channels.join(" & ")}) berhasil disimpan ke localStorage.`;
      newsletterStatus.classList.add("success");
    }
  });

  hapusNewsletterBtn?.addEventListener("click", () => {
    localStorage.removeItem(NEWSLETTER_KEY);
    channelCheckboxes.forEach((cb) => {
      cb.checked = false;
    });
    newsletterInput.value = "";
    newsletterWaInput.value = "";
    newsletterInput.required = false;
    newsletterWaInput.required = false;
    newsletterInput.setAttribute("aria-invalid", "false");
    newsletterWaInput.setAttribute("aria-invalid", "false");

    if (channelError) channelError.textContent = "";
    if (newsletterError) newsletterError.textContent = "";
    if (newsletterWaError) newsletterWaError.textContent = "";
    if (newsletterStatus) {
      newsletterStatus.textContent = "Preferensi channel Email & WhatsApp telah dihapus.";
      newsletterStatus.classList.remove("success");
    }
  });

  document.addEventListener("DOMContentLoaded", muatNewsletter);
}