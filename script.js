// Make sure this is NOT the placeholder text before deploying!
const scriptURL = "https://script.google.com/macros/s/AKfycbxlg1Kb-327eRkvzCoaJqZLjAuuvJqbtj-5Dvq1Voj_GF0oZsi7XhY5XEpemwwaz2Fl/exec";

const totalSpan = document.getElementById("total");
const submitButton = document.querySelector("button[type='submit']");

// Define Products & Prices
const oils = document.querySelectorAll(".oil");
const litres = document.querySelectorAll(".litre");
const prices = {
  "Groundnut Oil": 250,
  "Coconut Oil": 450,
  "Sesame Oil": 450
};

// Modal Elements
const modal = document.getElementById("thankYouModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const closeSpan = document.querySelector(".close-btn");

// Close Modal Logic
function closeModal() {
  modal.style.display = "none";
}
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (closeSpan) closeSpan.addEventListener("click", closeModal);
window.addEventListener("click", (e) => {
  if (e.target == modal) closeModal();
});

// 📍 Get Location Logic
const locationBtn = document.getElementById("getLocationBtn");
const addressInput = document.getElementById("address");

if (locationBtn) {
  locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    const originalText = locationBtn.innerText;
    locationBtn.innerText = "📍 Locating...";
    locationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        addressInput.value = (addressInput.value ? addressInput.value + "\n\n" : "") + `Location: ${mapLink}`;
        
        locationBtn.innerText = "✅ Location Added";
        setTimeout(() => {
          locationBtn.innerText = originalText;
          locationBtn.disabled = false;
        }, 3000);
      },
      () => {
        alert("Unable to retrieve location. Please allow access.");
        locationBtn.innerText = originalText;
        locationBtn.disabled = false;
      }
    );
  });
}

// 📅 Set Minimum Date to Today
const dateInput = document.getElementById("deliveryDate");
if (dateInput) {
  dateInput.min = new Date().toISOString().split("T")[0];
}

// 💳 Toggle UPI Details
const paymentSelect = document.getElementById("paymentMethod");
const upiDetails = document.getElementById("upiDetails");

if (paymentSelect && upiDetails) {
  paymentSelect.addEventListener("change", function() {
    upiDetails.style.display = (this.value === "UPI") ? "block" : "none";
  });
}

// 📋 Copy UPI ID Logic
const copyUpiBtn = document.getElementById("copyUpiBtn");
if (copyUpiBtn) {
  copyUpiBtn.addEventListener("click", () => {
    const upiText = document.getElementById("upiIdText").innerText;
    navigator.clipboard.writeText(upiText).then(() => {
      const originalText = copyUpiBtn.innerText;
      copyUpiBtn.innerText = "✅ Copied!";
      setTimeout(() => {
        copyUpiBtn.innerText = originalText;
      }, 2000);
    });
  });
}

// � Calculate Total
function calculateTotal() {
  let total = 0;

  oils.forEach((oil, index) => {
    if (oil.checked && litres[index].value) {
      total += prices[oil.value] * Number(litres[index].value);
    }
  });

  totalSpan.innerText = total;
}

oils.forEach(o => o.addEventListener("change", calculateTotal));
litres.forEach(l => l.addEventListener("input", calculateTotal));

//  Submit Order
document.getElementById("orderForm").addEventListener("submit", function(e) {
  e.preventDefault();

  // 📞 Phone Validation
  const phoneVal = document.getElementById("phone").value;
  if (!/^\d{10}$/.test(phoneVal)) {
    alert("Please enter a valid 10-digit phone number.");
    return;
  }

  // 📸 Payment Screenshot Validation
  const paymentMethodVal = document.getElementById("paymentMethod").value;
  const screenshotInput = document.getElementById("paymentScreenshot");

  if (paymentMethodVal === "UPI" && screenshotInput.files.length === 0) {
    alert("Please upload the payment screenshot for UPI verification.");
    return;
  }

  submitButton.classList.add("loading");
  submitButton.disabled = true;

  let selectedProducts = [];

  oils.forEach((oil, index) => {
    if (oil.checked && litres[index].value) {
      selectedProducts.push(
        `${oil.value} - ${litres[index].value}L`
      );
    }
  });

  const data = {
    name: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    deliveryDate: document.getElementById("deliveryDate").value,
    paymentMethod: paymentMethodVal + (screenshotInput.files.length > 0 ? ` (File: ${screenshotInput.files[0].name})` : ""),
    product: selectedProducts.join(", "),
    total: totalSpan.innerText
  };

  fetch(scriptURL, {
    method: "POST",
    body: JSON.stringify(data)
  })
  .then(() => {
    document.getElementById("orderForm").reset();
    totalSpan.innerText = 0;
    submitButton.classList.remove("loading");
    submitButton.disabled = false;
    modal.style.display = "flex"; // Show Modal
  })
  .catch(() => {
    document.getElementById("message").innerText = "❌ Error placing order";
    submitButton.classList.remove("loading");
    submitButton.disabled = false;
  });
});
