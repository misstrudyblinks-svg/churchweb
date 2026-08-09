import { auth, db } from "./firebase-config.js";
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

const announcementCollection = collection(db, "announcements");
const eventCollection = collection(db, "events");
const galleryCollection = collection(db, "gallery");
const memberCollection = collection(db, "members");
const sermonCollection = collection(db, "sermons");
const testimonyCollection = collection(db, "testimonies");

function escapeHtml(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatDate(value) {
    if (!value) return "";
    if (typeof value === "string") {
        const date = new Date(value + (value.length === 10 ? "T00:00:00" : ""));
        return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
    }
    if (value?.toDate) return value.toDate().toLocaleDateString();
    return value;
}

function sortNewest(items) {
    return items.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
    });
}

async function getCollectionItems(collectionRef) {
    const snapshot = await getDocs(collectionRef);
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

async function resizeImage(file) {
    if (!file) return "";

    if (!file.type.startsWith("image/")) {
        throw new Error("Please select an image file.");
    }

    const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read the image."));
        reader.readAsDataURL(file);
    });

    const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Could not load the image."));
        img.src = dataUrl;
    });

    // Keep the stored image comfortably below Firestore's 1 MiB document limit.
    const maxSize = 900;
    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let quality = 0.68;
    let compressed = canvas.toDataURL("image/jpeg", quality);

    // Reduce quality further if necessary.
    while (compressed.length > 750000 && quality > 0.45) {
        quality -= 0.05;
        compressed = canvas.toDataURL("image/jpeg", quality);
    }

    if (compressed.length > 850000) {
        throw new Error("This image is still too large after compression. Please choose a smaller image.");
    }

    return compressed;
}

async function requireAdmin() {
    if (!auth.currentUser) {
        throw new Error("You must be logged in as an administrator.");
    }
}

// -----------------------------
// ANNOUNCEMENTS
// -----------------------------
const announcementForm = document.querySelector(".form-container form");
const announcementTable = document.querySelector(".table-container tbody");

async function loadAdminAnnouncements() {
    if (!announcementTable) return;

    try {
        const items = sortNewest(await getCollectionItems(announcementCollection));
        announcementTable.innerHTML = items.length
            ? items.map((item) => `
                <tr>
                    <td>${escapeHtml(item.title)}</td>
                    <td>${escapeHtml(formatDate(item.date))}</td>
                    <td>${escapeHtml(item.message)}</td>
                    <td>
                        <button class="delete" data-delete-announcement="${item.id}">
                            <i class="fa fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="4">No announcements yet.</td></tr>`;

        announcementTable.querySelectorAll("[data-delete-announcement]").forEach((button) => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this announcement?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "announcements", button.dataset.deleteAnnouncement));
                    await loadAdminAnnouncements();
                    await loadHomepageAnnouncements();
                } catch (error) {
                    console.error(error);
                    alert(error.message);
                }
            });
        });
    } catch (error) {
        console.error(error);
        announcementTable.innerHTML = `<tr><td colspan="4">Could not load announcements.</td></tr>`;
    }
}

if (announcementForm && window.location.pathname.includes("announcements")) {
    announcementForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const inputs = announcementForm.querySelectorAll("input,textarea");
        const title = inputs[0]?.value.trim();
        const date = inputs[1]?.value;
        const message = inputs[2]?.value.trim();
        const file = announcementForm.querySelector('input[type="file"]')?.files[0];
        const button = announcementForm.querySelector("button");

        if (!title || !date || !message) {
            alert("Please complete the announcement title, date and message.");
            return;
        }

        button.disabled = true;
        button.textContent = "Publishing...";

        try {
            await requireAdmin();
            const image = file ? await resizeImage(file) : "";

            await addDoc(announcementCollection, {
                title,
                date,
                message,
                image,
                createdAt: serverTimestamp()
            });

            alert("Announcement published successfully.");
            announcementForm.reset();
            await loadAdminAnnouncements();
        } catch (error) {
            console.error(error);
            alert(error.message || "Could not publish the announcement.");
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="fa fa-paper-plane"></i> Publish Announcement';
        }
    });

    loadAdminAnnouncements();
}

async function loadHomepageAnnouncements() {
    const section = document.querySelector(".announcement");
    const list = section?.querySelector(".announcement-list");
    if (!list) return;

    try {
        const items = sortNewest(await getCollectionItems(announcementCollection)).slice(0, 5);
        list.innerHTML = items.length
            ? items.map((item) => `
                <article class="firebase-announcement">
                    ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy">` : ""}
                    <h3>${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.message)}</p>
                    <small>${escapeHtml(formatDate(item.date))}</small>
                </article>
            `).join("")
            : `<p>No announcements have been published yet.</p>`;
    } catch (error) {
        console.error(error);
        list.innerHTML = `<p>Announcements are temporarily unavailable.</p>`;
    }
}

// -----------------------------
// EVENTS / UPCOMING PROGRAMS
// -----------------------------
const eventForm = document.querySelector(".form-container form");
const eventTable = document.querySelector(".table-container tbody");

async function loadAdminEvents() {
    if (!eventTable) return;

    try {
        const items = (await getCollectionItems(eventCollection))
            .sort((a, b) => eventDateTime(a) - eventDateTime(b));
        eventTable.innerHTML = items.length
            ? items.map((item) => `
                <tr>
                    <td>${item.image ? `<img src="${item.image}" class="event-img" alt="">` : ""}</td>
                    <td>${escapeHtml(item.title)}</td>
                    <td>${escapeHtml(formatDate(item.date))}</td>
                    <td>${escapeHtml(item.time)}</td>
                    <td>${escapeHtml(item.venue)}</td>
                    <td>
                        <button class="delete" data-delete-event="${item.id}">
                            <i class="fa fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="6">No upcoming programs yet.</td></tr>`;

        eventTable.querySelectorAll("[data-delete-event]").forEach((button) => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this event/program?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "events", button.dataset.deleteEvent));
                    await loadAdminEvents();
                    await loadHomepageEvents();
                } catch (error) {
                    console.error(error);
                    alert(error.message);
                }
            });
        });
    } catch (error) {
        console.error(error);
        eventTable.innerHTML = `<tr><td colspan="6">Could not load events.</td></tr>`;
    }
}

if (eventForm && window.location.pathname.includes("events")) {
    eventForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const title = eventForm.querySelector('input[type="text"]')?.value.trim();
        const date = eventForm.querySelector('input[type="date"]')?.value;
        const time = eventForm.querySelector('input[type="time"]')?.value;
        const venue = eventForm.querySelectorAll('input[type="text"]')[1]?.value.trim();
        const description = eventForm.querySelector('textarea')?.value.trim();
        const file = eventForm.querySelector('input[type="file"]')?.files[0];
        const button = eventForm.querySelector("button");

        if (!title || !date || !time || !venue) {
            alert("Please complete the event title, date, time and venue.");
            return;
        }

        button.disabled = true;
        button.textContent = "Adding...";

        try {
            await requireAdmin();
            const image = file ? await resizeImage(file) : "";

            await addDoc(eventCollection, {
                title,
                date,
                time,
                venue,
                description,
                image,
                createdAt: serverTimestamp()
            });

            alert("Event/program added successfully.");
            eventForm.reset();
            await loadAdminEvents();
        } catch (error) {
            console.error(error);
            alert(error.message || "Could not add the event.");
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="fa fa-plus"></i> Add Event';
        }
    });

    loadAdminEvents();
}

function eventDateTime(item) {
    const date = item?.date || "9999-12-31";
    const time = item?.time || "00:00";
    const parsed = new Date(`${date}T${time}`);
    return Number.isNaN(parsed.getTime()) ? Number.MAX_SAFE_INTEGER : parsed.getTime();
}

async function loadHomepageEvents() {
    const section = document.querySelector("#events");
    const container = section?.querySelector(".firebase-events");
    if (!container) return;

    try {
        const now = Date.now();
        const items = (await getCollectionItems(eventCollection))
            .filter((item) => eventDateTime(item) >= now)
            .sort((a, b) => eventDateTime(a) - eventDateTime(b))
            .slice(0, 6);

        container.innerHTML = items.length
            ? items.map((item) => `
                <article class="event-card">
                    ${item.image ? `<img src="${item.image}" class="event-img" alt="${escapeHtml(item.title)}" loading="lazy">` : ""}
                    <h3>${escapeHtml(item.title)}</h3>
                    <p>📅 ${escapeHtml(formatDate(item.date))}</p>
                    <p>⏰ ${escapeHtml(item.time)}</p>
                    <p>📍 ${escapeHtml(item.venue)}</p>
                    ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
                </article>
            `).join("")
            : `<p>No upcoming programs have been published yet.</p>`;
    } catch (error) {
        console.error(error);
        container.innerHTML = `<p>Upcoming programs are temporarily unavailable.</p>`;
    }
}

// -----------------------------
// GALLERY
// -----------------------------
const galleryForm = document.querySelector(".form-container form");
const galleryContainer = document.querySelector(".gallery-grid");
const galleryImageInput = document.querySelector("#gallery-image-input");
const galleryPreview = document.querySelector("#gallery-preview");

if (galleryImageInput && galleryPreview) {
    galleryImageInput.addEventListener("change", () => {
        const file = galleryImageInput.files?.[0];
        galleryPreview.innerHTML = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            galleryPreview.innerHTML = '<p>Please select an image file.</p>';
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        galleryPreview.innerHTML = `
            <img src="${previewUrl}" alt="Selected image preview"
                 style="max-width:220px;max-height:160px;object-fit:cover;border-radius:8px;">
        `;
    });
}



async function loadAdminGallery() {
    if (!galleryContainer) return;

    try {
        const items = sortNewest(await getCollectionItems(galleryCollection));
        galleryContainer.innerHTML = items.length
            ? items.map((item) => `
                <div class="gallery-card">
                    <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy">
                    <div class="gallery-info">
                        <h3>${escapeHtml(item.title)}</h3>
                        <small>${escapeHtml(item.category || "")}</small>
                        <button class="delete" data-delete-gallery="${item.id}">
                            <i class="fa fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `).join("")
            : `<p>No gallery images yet.</p>`;

        galleryContainer.querySelectorAll("[data-delete-gallery]").forEach((button) => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this gallery image?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "gallery", button.dataset.deleteGallery));
                    await loadAdminGallery();
                    await loadHomepageGallery();
                } catch (error) {
                    console.error(error);
                    alert(error.message);
                }
            });
        });
    } catch (error) {
        console.error(error);
        galleryContainer.innerHTML = `<p>Could not load the gallery.</p>`;
    }
}

if (galleryForm && window.location.pathname.includes("gallery")) {
    galleryForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const inputs = galleryForm.querySelectorAll("input,select,textarea");
        const title = inputs[0]?.value.trim();
        const category = inputs[1]?.value;
        const description = inputs[2]?.value.trim();
        const file = galleryForm.querySelector('input[type="file"]')?.files[0];
        const button = galleryForm.querySelector("button");

        if (!title || !file) {
            alert("Please enter an image title and select an image.");
            return;
        }

        button.disabled = true;
        button.textContent = "Uploading...";

        try {
            await requireAdmin();
            const image = await resizeImage(file);

            await addDoc(galleryCollection, {
                title,
                category,
                description,
                image,
                createdAt: serverTimestamp()
            });

            alert("Image uploaded successfully.");
            galleryForm.reset();
            await loadAdminGallery();
        } catch (error) {
            console.error(error);
            alert(error.message || "Could not upload the image.");
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="fa fa-upload"></i> Upload Image';
        }
    });

    loadAdminGallery();
}

async function loadHomepageGallery() {
    const container = document.querySelector("#gallery .gallery");
    if (!container) return;

    try {
        const items = sortNewest(await getCollectionItems(galleryCollection));
        container.innerHTML = items.length
            ? items.map((item) => `
                <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy">
            `).join("")
            : `<p>No gallery images have been published yet.</p>`;
    } catch (error) {
        console.error(error);
        container.innerHTML = `<p>Gallery is temporarily unavailable.</p>`;
    }
}

// Dashboard event count.
async function loadDashboardEventCount() {
    const dashboard = document.querySelector(".cards");
    if (!dashboard) return;
    const eventCard = [...dashboard.querySelectorAll(".card")].find((card) =>
        card.textContent.includes("Upcoming Events")
    );
    const count = eventCard?.querySelector("h2");
    if (!count) return;

    try {
        const items = (await getCollectionItems(eventCollection))
            .filter((item) => eventDateTime(item) >= Date.now());
        count.textContent = items.length;
    } catch (error) {
        console.error(error);
    }
}

loadHomepageAnnouncements();
loadHomepageEvents();
loadHomepageGallery();
loadDashboardEventCount();

// -----------------------------
// MEMBERS (ADMIN ONLY)
// -----------------------------
const memberForm = document.querySelector("#member-form");
const memberTable = document.querySelector("#members-table tbody");
const memberIdInput = document.querySelector("#member-id");

async function getNextMemberId() {
    const items = await getCollectionItems(memberCollection);
    let max = 0;
    items.forEach((item) => {
        const match = String(item.memberId || "").match(/^TCPM(\d+)$/i);
        if (match) max = Math.max(max, Number(match[1]));
    });
    return `TCPM${String(max + 1).padStart(3, "0")}`;
}

async function loadAdminMembers() {
    if (!memberTable) return;
    try {
        const items = (await getCollectionItems(memberCollection))
            .sort((a,b) => String(a.name||"").localeCompare(String(b.name||"")));
        memberTable.innerHTML = items.length ? items.map(item => `
            <tr>
                <td>${item.photo ? `<img src="${item.photo}" class="member-img" alt="">` : ""}</td>
                <td>${escapeHtml(item.memberId)}</td>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.gender)}</td>
                <td>${escapeHtml(item.phone)}</td>
                <td>${escapeHtml(item.ministry)}</td>
                <td>
                    <button class="delete" data-delete-member="${item.id}">
                        <i class="fa fa-trash"></i>
                    </button>
                </td>
            </tr>`).join("") : `<tr><td colspan="7">No members registered yet.</td></tr>`;
        memberTable.querySelectorAll("[data-delete-member]").forEach(button => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this member?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "members", button.dataset.deleteMember));
                    await loadAdminMembers();
                    await loadDashboardMemberCount();
                } catch (error) { alert(error.message); }
            });
        });
    } catch (error) {
        console.error(error);
        memberTable.innerHTML = `<tr><td colspan="7">Could not load members.</td></tr>`;
    }
}

if (memberForm) {
    (async () => {
        if (memberIdInput) {
            try { memberIdInput.value = await getNextMemberId(); } catch (_) {}
        }
    })();
    memberForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const get = (name) => memberForm.querySelector(`[name="${name}"]`)?.value.trim() || "";
        const button = memberForm.querySelector("button.save");
        const file = memberForm.querySelector('input[name="photo"]')?.files?.[0];
        const name = get("name");
        if (!name) { alert("Please enter the member's full name."); return; }
        button.disabled = true;
        button.textContent = "Saving...";
        try {
            await requireAdmin();
            const memberId = memberIdInput?.value || await getNextMemberId();
            const photo = file ? await resizeImage(file) : "";
            await addDoc(memberCollection, {
                memberId, name, gender:get("gender"), dob:get("dob"), phone:get("phone"),
                email:get("email"), occupation:get("occupation"), marital:get("marital"),
                ministry:get("ministry"), joined:get("joined"), address:get("address"),
                photo, createdAt:serverTimestamp()
            });
            alert("Member registered successfully.");
            memberForm.reset();
            if (memberIdInput) memberIdInput.value = await getNextMemberId();
            if (memberTable) await loadAdminMembers();
            await loadDashboardMemberCount();
        } catch (error) {
            console.error(error);
            alert(error.message || "Could not register member.");
        } finally {
            button.disabled = false;
            button.textContent = "Save Member";
        }
    });
}

// Load protected member data only after Firebase has restored the admin session.
// This listener is intentionally outside the member registration form block,
// because members.html does not contain #member-form.
onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    if (memberTable) {
        await loadAdminMembers();
    }

    if (memberForm && memberIdInput) {
        try {
            memberIdInput.value = await getNextMemberId();
        } catch (error) {
            console.error("Could not generate member ID:", error);
        }
    }

    await loadDashboardMemberCount();
});

async function loadDashboardMemberCount() {
    const dashboard = document.querySelector(".cards");
    if (!dashboard) return;
    const card = [...dashboard.querySelectorAll(".card")].find(c => c.textContent.includes("Total Members"));
    const count = card?.querySelector("h2");
    if (!count) return;
    try { count.textContent = (await getCollectionItems(memberCollection)).length; } catch (error) { console.error(error); }
}

// -----------------------------
// SERMONS (ADMIN ONLY)
// -----------------------------
const sermonForm = document.querySelector("#sermon-form");
const sermonTable = document.querySelector("#sermons-table tbody");

async function loadAdminSermons() {
    if (!sermonTable) return;
    try {
        const items = sortNewest(await getCollectionItems(sermonCollection));
        sermonTable.innerHTML = items.length ? items.map(item => `
            <tr>
                <td>${escapeHtml(item.title)}</td>
                <td>${escapeHtml(item.preacher)}</td>
                <td>${escapeHtml(formatDate(item.date))}</td>
                <td>${escapeHtml(item.category)}</td>
                <td>
                    ${item.video ? `<a href="${escapeHtml(item.video)}" target="_blank" rel="noopener">Video</a>` : ""} ${item.audio ? `<a href="${escapeHtml(item.audio)}" target="_blank" rel="noopener">Audio</a>` : ""}
                    <button class="delete" data-delete-sermon="${item.id}"><i class="fa fa-trash"></i></button>
                </td>
            </tr>`).join("") : `<tr><td colspan="5">No sermons published yet.</td></tr>`;
        sermonTable.querySelectorAll("[data-delete-sermon]").forEach(button => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this sermon?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "sermons", button.dataset.deleteSermon));
                    await loadAdminSermons();
                    await loadHomepageSermons();
                } catch (error) { alert(error.message); }
            });
        });
    } catch (error) {
        console.error(error);
        sermonTable.innerHTML = `<tr><td colspan="5">Could not load sermons.</td></tr>`;
    }
}

if (sermonForm) {
    sermonForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const get = (name) => sermonForm.querySelector(`[name="${name}"]`)?.value.trim() || "";
        const button = sermonForm.querySelector("button");
        if (!get("title") || !get("preacher") || !get("date")) {
            alert("Please complete the sermon title, preacher and date.");
            return;
        }
        button.disabled = true; button.textContent = "Publishing...";
        try {
            await requireAdmin();
            await addDoc(sermonCollection, {
                title:get("title"), preacher:get("preacher"), date:get("date"),
                category:get("category"), description:get("description"),
                video:get("video"), audio:get("audio"), createdAt:serverTimestamp()
            });
            alert("Sermon published successfully.");
            sermonForm.reset();
            await loadAdminSermons();
        } catch (error) {
            console.error(error);
            alert(error.message || "Could not publish sermon.");
        } finally { button.disabled = false; button.innerHTML = '<i class="fa fa-upload"></i> Publish Sermon'; }
    });
    loadAdminSermons();
}

async function loadHomepageSermons() {
    const section = document.querySelector("#sermons");
    const container = section?.querySelector(".firebase-sermons");
    if (!container) return;
    try {
        const items = sortNewest(await getCollectionItems(sermonCollection)).slice(0, 6);
        container.innerHTML = items.length ? items.map(item => `
            <article class="sermon-card">
                <h3>${escapeHtml(item.title)}</h3>
                <p>Preacher: ${escapeHtml(item.preacher)}</p>
                <p>Category: ${escapeHtml(item.category || "")}</p>
                ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
                ${item.video ? `<a href="${escapeHtml(item.video)}" target="_blank" rel="noopener"><button>Watch Sermon</button></a>` : ""} ${item.audio ? `<a href="${escapeHtml(item.audio)}" target="_blank" rel="noopener"><button>Listen to Sermon</button></a>` : ""}
            </article>`).join("") : `<p>No sermons have been published yet.</p>`;
    } catch (error) {
        console.error(error);
        container.innerHTML = `<p>Sermons are temporarily unavailable.</p>`;
    }
}

async function loadDashboardSermonCount() {
    const dashboard = document.querySelector(".cards");
    if (!dashboard) return;
    const card = [...dashboard.querySelectorAll(".card")].find(c => c.textContent.includes("Sermons"));
    const count = card?.querySelector("h2");
    if (!count) return;
    try { count.textContent = (await getCollectionItems(sermonCollection)).length; } catch (error) { console.error(error); }
}

// -----------------------------
// TESTIMONIES
// -----------------------------
const testimonyForm = document.querySelector("#testimony-form");
const testimonyList = document.querySelector("#testimony-list");
const testimonyTable = document.querySelector("#testimonies-table tbody");

if (testimonyForm) {
    testimonyForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = testimonyForm.querySelector('[name="name"]')?.value.trim() || "";
        const testimony = testimonyForm.querySelector('[name="testimony"]')?.value.trim() || "";
        const photoFile = testimonyForm.querySelector('[name="photo"]')?.files?.[0];
        const button = testimonyForm.querySelector("button");
        if (!name || !testimony || !photoFile) { alert("Please enter your name, testimony, and upload your photo."); return; }
        button.disabled = true; button.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending...';
        try {
            const photo = await resizeImage(photoFile);
            await addDoc(testimonyCollection, {
                name, testimony, photo, approved:false, createdAt:serverTimestamp()
            });
            alert("Thank you. Your testimony has been sent for approval.");
            testimonyForm.reset();
        } catch (error) {
            console.error(error);
            alert("Your testimony could not be submitted. Please try again.");
        } finally { button.disabled = false; button.innerHTML = '<i class="fa fa-paper-plane"></i> Submit Testimony'; }
    });
}

async function loadHomepageTestimonies() {
    if (!testimonyList) return;
    try {
        const items = sortNewest((await getCollectionItems(testimonyCollection)).filter(item => item.approved === true)).slice(0, 6);
        testimonyList.innerHTML = items.length ? items.map(item => `
            <article class="testimony-card">
                <div class="testimony-card-head">
                    ${item.photo ? `<img src="${item.photo}" alt="${escapeHtml(item.name)}" class="testimony-avatar">` : `<div class="testimony-avatar testimony-avatar-fallback"><i class="fa fa-user"></i></div>`}
                    <div><h3>${escapeHtml(item.name)}</h3><span><i class="fa fa-heart"></i> Testimony</span></div>
                </div>
                <p>${escapeHtml(item.testimony)}</p>
            </article>`).join("") : `<p>No testimonies have been published yet.</p>`;
    } catch (error) {
        console.error(error);
        testimonyList.innerHTML = `<p>Testimonies are temporarily unavailable.</p>`;
    }
}

async function loadAdminTestimonies() {
    if (!testimonyTable) return;
    try {
        const items = sortNewest(await getCollectionItems(testimonyCollection));
        testimonyTable.innerHTML = items.length ? items.map(item => `
            <tr>
                <td><div class="admin-testimony-person">${item.photo ? `<img src="${item.photo}" alt="${escapeHtml(item.name)}">` : `<span><i class="fa fa-user"></i></span>`}<strong>${escapeHtml(item.name)}</strong></div></td>
                <td>${escapeHtml(item.testimony)}</td>
                <td><span class="${item.approved ? "status-approved" : "status-pending"}">${item.approved ? "Approved" : "Pending"}</span></td>
                <td>
                    ${!item.approved ? `<button class="approve" data-approve-testimony="${item.id}"><i class="fa fa-check"></i> Approve</button>` : ""}
                    <button class="delete" data-delete-testimony="${item.id}"><i class="fa fa-trash"></i> Delete</button>
                </td>
            </tr>`).join("") : `<tr><td colspan="4">No testimonies submitted yet.</td></tr>`;
        testimonyTable.querySelectorAll("[data-approve-testimony]").forEach(button => {
            button.addEventListener("click", async () => {
                try {
                    await requireAdmin();
                    await updateDoc(doc(db, "testimonies", button.dataset.approveTestimony), { approved:true, approvedAt:serverTimestamp() });
                    await loadAdminTestimonies();
                    await loadHomepageTestimonies();
                } catch (error) { alert(error.message); }
            });
        });
        testimonyTable.querySelectorAll("[data-delete-testimony]").forEach(button => {
            button.addEventListener("click", async () => {
                if (!confirm("Delete this testimony?")) return;
                try {
                    await requireAdmin();
                    await deleteDoc(doc(db, "testimonies", button.dataset.deleteTestimony));
                    await loadAdminTestimonies();
                } catch (error) { alert(error.message); }
            });
        });
    } catch (error) {
        console.error(error);
        testimonyTable.innerHTML = `<tr><td colspan="4">Could not load testimonies.</td></tr>`;
    }
}

loadHomepageSermons();
loadDashboardSermonCount();
loadHomepageTestimonies();
loadAdminTestimonies();
