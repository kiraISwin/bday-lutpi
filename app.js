const SUPABASE_URL = "https://jmhwbribcqxmjbsqyjms.supabase.co";
const SUPABASE_KEY = "sb_publishable_pHFsjPgZgCVbVQ2UlgTQ_Q_sfP5-34e";

const FOLDER = {
  id: "terimakasih-kawan",
  title: "Terimakasih kawan",
  color: "#FFD000",
  icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
};

let allWishes = [];

const folderGrid = document.getElementById("folderGrid");
const totalCountBadge = document.getElementById("totalCountBadge");
const wishModal = document.getElementById("wishModal");
const listModal = document.getElementById("listModal");
const wishesFeed = document.getElementById("wishesFeed");
const listModalTitle = document.getElementById("listModalTitle");
const quickWishInput = document.getElementById("quickWishInput");
const wishMessage = document.getElementById("wishMessage");

async function fetchWishes() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/wishes?select=*&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
        },
      },
    );
    if (!res.ok) throw new Error("Gagal mengambil data");
    allWishes = await res.json();
  } catch (err) {
    console.warn("Mode fallback lokal aktif:", err.message);
    allWishes = JSON.parse(localStorage.getItem("local_bday_wishes") || "[]");
  }
  renderFolder();
}

function renderFolder() {
  const countLabel = `${allWishes.length} ${allWishes.length === 1 ? "wish" : "wishes"}`;
  totalCountBadge.textContent = countLabel;

  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const hasNew = allWishes.some(
    (w) => new Date(w.created_at).getTime() > oneDayAgo,
  );

  folderGrid.innerHTML = `
    <div class="folder-wrapper" onclick="openFolder()">
      <div class="folder-tab" style="background-color: ${FOLDER.color};"></div>
      <div class="folder-card">
        <div class="folder-card-top">
          <div class="folder-icon-box" style="background-color: ${FOLDER.color};">
            ${FOLDER.icon}
          </div>
          <div class="folder-meta">
            <span class="folder-count">${countLabel}</span>
            ${hasNew ? `<span class="new-pill">NEW</span>` : ""}
          </div>
        </div>
        <div class="folder-title">${FOLDER.title}</div>
      </div>
    </div>
  `;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

window.openFolder = function () {
  listModalTitle.textContent = FOLDER.title;
  renderWishList(allWishes);
  listModal.classList.add("open");
};

function renderWishList(list) {
  if (!list.length) {
    wishesFeed.innerHTML = `<div class="empty-state">Belum ada ucapan masuk.<br>Klik tombol + kuning untuk jadi yang pertama!</div>`;
    return;
  }

  wishesFeed.innerHTML = list
    .map((item) => {
      const dateStr = new Date(item.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      return `
      <div class="wish-item">
        <div class="wish-item-header">
          <span class="wish-sender">${escapeHTML(item.sender)}</span>
          <span class="wish-tag" style="background:${FOLDER.color};">HBD Lutpi</span>
        </div>
        <div class="wish-body">${escapeHTML(item.message)}</div>
        <span class="wish-date">${dateStr}</span>
      </div>
    `;
    })
    .join("");
}

function openWriteModal() {
  if (quickWishInput.value.trim()) {
    wishMessage.value = quickWishInput.value.trim();
  }
  wishModal.classList.add("open");
}

document
  .getElementById("btnOpenModal")
  .addEventListener("click", openWriteModal);
document
  .getElementById("btnOpenModalFromInput")
  .addEventListener("click", openWriteModal);
document
  .getElementById("btnCloseModal")
  .addEventListener("click", () => wishModal.classList.remove("open"));
document
  .getElementById("btnCloseListModal")
  .addEventListener("click", () => listModal.classList.remove("open"));

document.getElementById("btnAllWishes").addEventListener("click", openFolder);

document.getElementById("btnSearchToggle").addEventListener("click", () => {
  const box = document.getElementById("searchContainer");
  box.classList.toggle("active");
  if (box.classList.contains("active")) {
    document.getElementById("searchInput").focus();
  }
});

document.getElementById("searchInput").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) return;
  const matched = allWishes.filter(
    (w) =>
      w.sender.toLowerCase().includes(q) || w.message.toLowerCase().includes(q),
  );
  listModalTitle.textContent = `Hasil Pencarian: "${e.target.value}"`;
  renderWishList(matched);
  listModal.classList.add("open");
});

document.getElementById("btnInfo").addEventListener("click", () => {
  listModalTitle.textContent = "lutpi ganteng";
  wishesFeed.innerHTML = `
    <div class="wish-item">
      <div class="wish-sender">Cara Kirim Ucapan</div>
      <div class="wish-body" style="margin-top:6px;">
        1. Ketik ucapan singkat di kolom atas atau langsung klik tombol <b>+ kuning</b>.<br>
        2. Isi nama kamu & pesan ucapan, lalu kirim.<br>
        3. Klik folder <b>Terimakasih kawan</b> untuk baca semua ucapan yang masuk!
      </div>
    </div>
  `;
  listModal.classList.add("open");
});

document.getElementById("wishForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("btnSubmitWish");
  btn.disabled = true;
  btn.textContent = "Menyimpan...";

  const payload = {
    sender: document.getElementById("senderName").value.trim(),
    category: FOLDER.id,
    message: wishMessage.value.trim(),
  };

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishes`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Gagal simpan ke server");
  } catch (err) {
    const local = JSON.parse(localStorage.getItem("local_bday_wishes") || "[]");
    local.unshift({ ...payload, created_at: new Date().toISOString() });
    localStorage.setItem("local_bday_wishes", JSON.stringify(local));
  }

  document.getElementById("wishForm").reset();
  quickWishInput.value = "";
  btn.disabled = false;
  btn.textContent = "Kirim Ucapan";
  wishModal.classList.remove("open");
  await fetchWishes();
});

[wishModal, listModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
});

fetchWishes();
