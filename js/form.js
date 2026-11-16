"use strict";

const STORAGE_KEY = "kopi-nusa-preferensi-kontak";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const simpanPrefBtn = document.querySelector("#simpan-preferensi");
const hapusPrefBtn = document.querySelector("#hapus-preferensi");

const fieldNames = ["nama", "email", "telepon", "paket", "pesan", "setuju"];
const fields = fieldNames
  .map((id) => document.querySelector(`#${id}`))
  .filter(Boolean);

const radioGroups = [
  { name: "topik", errorId: "topik-error" },
  { name: "waktu_kontak", errorId: "waktu_kontak-error" }
];

function getFieldError(field) {
  const validity = field.validity;

  if (validity.valueMissing) {
    if (field.type === "checkbox") {
      return "Anda wajib mencentang persetujuan terlebih dahulu.";
    }
    return "Bagian ini wajib diisi.";
  }
  if (validity.typeMismatch) {
    return "Format data belum sesuai (contoh: nama@email.com).";
  }
  if (validity.tooShort) {
    return `Isi minimal ${field.minLength} karakter.`;
  }
  if (validity.patternMismatch) {
    return "Nomor WhatsApp harus diawali 08 dan terdiri dari 10–13 digit angka.";
  }
  return "";
}

function tampilkanError(field, pesan) {
  const errorEl = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (errorEl) {
    errorEl.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiRadioGroup(groupName, errorId) {
  const radios = document.querySelectorAll(`input[name="${groupName}"]`);
  const errorEl = document.querySelector(`#${errorId}`);
  const adaTerpilih = Array.from(radios).some((radio) => radio.checked);

  if (radios.length > 0) {
    radios[0].setCustomValidity(adaTerpilih ? "" : "Pilih salah satu opsi.");
  }

  radios.forEach((radio) => {
    radio.setAttribute("aria-invalid", adaTerpilih ? "false" : "true");
  });

  if (errorEl) {
    errorEl.textContent = adaTerpilih ? "" : "Silakan pilih salah satu opsi di atas.";
  }

  return adaTerpilih;
}

function tampilkanPreview() {
  if (!form || !preview || !formFeedback) return;

  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `WhatsApp: ${data.get("telepon")}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Waktu Kontak: ${data.get("waktu_kontak")}`,
    `Pesan: ${data.get("pesan")}`
  ].join("\n");

  formFeedback.textContent = "Form valid. Preview data berhasil dibuat dan preferensi disimpan.";
  formFeedback.classList.add("success");
}

function simpanPreferensi(tampilkanStatus = true) {
  if (!form) return;

  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket") || "",
    topik: data.get("topik") || "",
    waktu_kontak: data.get("waktu_kontak") || "",
    updatedAt: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));

  if (tampilkanStatus && formFeedback) {
    formFeedback.textContent = "Preferensi paket dan kontak berhasil disimpan ke localStorage.";
    formFeedback.classList.add("success");
  }
}

function muatPreferensi() {
  if (!form) return;

  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) return;

    const preferensi = JSON.parse(tersimpan);

    const paketSelect = document.querySelector("#paket");
    if (paketSelect && preferensi.paket) {
      paketSelect.value = preferensi.paket;
    }

    if (preferensi.topik) {
      const topikRadio = document.querySelector(`input[name="topik"][value="${preferensi.topik}"]`);
      if (topikRadio) topikRadio.checked = true;
    }

    if (preferensi.waktu_kontak) {
      const waktuRadio = document.querySelector(`input[name="waktu_kontak"][value="${preferensi.waktu_kontak}"]`);
      if (waktuRadio) waktuRadio.checked = true;
    }
  } catch (error) {
    console.warn("Data preferensi di localStorage rusak atau tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
  }
}

function hapusPreferensi() {
  localStorage.removeItem(STORAGE_KEY);

  if (form) {
    const paketSelect = document.querySelector("#paket");
    if (paketSelect) paketSelect.value = "";

    radioGroups.forEach(({ name }) => {
      document.querySelectorAll(`input[name="${name}"]`).forEach((radio) => {
        radio.checked = false;
      });
    });
  }

  if (formFeedback) {
    formFeedback.textContent = "Preferensi lokal telah dihapus dari localStorage.";
    formFeedback.classList.remove("success");
  }
}

if (form) {
  console.log("Target form dan fields P12 ditemukan:", { form, fields });

  fields.forEach((field) => {
    const eventName = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "blur";
    field.addEventListener(eventName, () => validasiField(field));
  });

  radioGroups.forEach(({ name, errorId }) => {
    document.querySelectorAll(`input[name="${name}"]`).forEach((radio) => {
      radio.addEventListener("change", () => validasiRadioGroup(name, errorId));
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const semuaFieldValid = fields.map((field) => validasiField(field)).every(Boolean);
    const semuaRadioValid = radioGroups
      .map(({ name, errorId }) => validasiRadioGroup(name, errorId))
      .every(Boolean);

    if (!semuaFieldValid || !semuaRadioValid || !form.checkValidity()) {
      if (formFeedback) {
        formFeedback.textContent = "Periksa kembali bagian yang ditandai merah sebelum mengirim.";
        formFeedback.classList.remove("success");
      }
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

    tampilkanPreview();
    simpanPreferensi(false);
  });

  simpanPrefBtn?.addEventListener("click", () => simpanPreferensi(true));
  hapusPrefBtn?.addEventListener("click", hapusPreferensi);

  document.addEventListener("DOMContentLoaded", muatPreferensi);
}