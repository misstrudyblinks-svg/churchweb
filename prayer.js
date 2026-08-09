// ==========================================
// THE CALL PRAYER MINISTRY
// PRAYER REQUEST SYSTEM
// ==========================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    updateDoc,
    doc,
    orderBy,
    query,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";


// ==========================================
// FIREBASE CONFIG
// ==========================================

const firebaseConfig = {

    apiKey: "AIzaSyDcHbZy4WhAknGcKivjya5uRbvKDA9-XCM",

    authDomain: "tcpmweb.firebaseapp.com",

    projectId: "tcpmweb",

    storageBucket: "tcpmweb.firebasestorage.app",

    messagingSenderId: "152775909902",

    appId: "1:152775909902:web:878d2ad6cd57f8bfc9d25f",

    measurementId: "G-SECLPGFH74"

};


// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);


// ==========================================
// MEMBER PRAYER REQUEST FORM
// ==========================================

const prayerForm =
    document.getElementById("prayerRequestForm");


if (prayerForm) {

    prayerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const name =
                document.getElementById(
                    "prayerName"
                ).value.trim();


            const phone =
                document.getElementById(
                    "prayerPhone"
                ).value.trim();


            const request =
                document.getElementById(
                    "prayerMessage"
                ).value.trim();


            if (!name || !phone || !request) {

                alert(
                    "Please complete all fields."
                );

                return;

            }


            const button =
                document.getElementById(
                    "prayerSubmitBtn"
                );


            button.disabled = true;

            button.innerHTML =
                '<i class="fa fa-spinner fa-spin"></i> Sending...';


            try {

                await addDoc(
                    collection(
                        db,
                        "prayerRequests"
                    ),
                    {

                        name: name,

                        phone: phone,

                        request: request,

                        status: "Pending",

                        createdAt:
                            serverTimestamp()

                    }
                );


                alert(
                    "Your prayer request has been submitted successfully. God bless you."
                );


                prayerForm.reset();


            }

            catch (error) {

                console.error(
                    "Prayer request error:",
                    error
                );


                alert(
                    "Unable to submit your prayer request. Please try again."
                );

            }


            button.disabled = false;

            button.innerHTML =
                '<i class="fa fa-paper-plane"></i> Submit Request';

        }
    );

}


// ==========================================
// ADMIN PRAYER REQUESTS
// ==========================================

const prayerTable =
    document.querySelector(
        ".table-container tbody"
    );


async function displayPrayerRequests() {

    if (!prayerTable) {

        return;

    }


    prayerTable.innerHTML = `

        <tr>

            <td colspan="6"
                style="text-align:center;padding:30px;">

                <i class="fa fa-spinner fa-spin"></i>
                Loading prayer requests...

            </td>

        </tr>

    `;


    try {

        const prayerQuery = query(
            collection(
                db,
                "prayerRequests"
            ),
            orderBy(
                "createdAt",
                "desc"
            )
        );


        const snapshot =
            await getDocs(prayerQuery);


        prayerTable.innerHTML = "";


        if (snapshot.empty) {

            prayerTable.innerHTML = `

                <tr>

                    <td colspan="6"
                        style="text-align:center;padding:30px;">

                        No prayer requests yet.

                    </td>

                </tr>

            `;

            return;

        }


        snapshot.forEach(
            function (prayerDoc) {

                const prayer =
                    prayerDoc.data();


                const id =
                    prayerDoc.id;


                let date = "—";


                if (prayer.createdAt) {

                    date =
                        prayer.createdAt
                            .toDate()
                            .toLocaleDateString(
                                "en-GB",
                                {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                }
                            );

                }


                const status =
                    prayer.status ||
                    "Pending";


                const statusClass =
                    status.toLowerCase() ===
                    "prayed"
                        ? "approved"
                        : "pending";


                prayerTable.innerHTML += `

                    <tr>

                        <td>
                            ${escapeHTML(
                                prayer.name || ""
                            )}
                        </td>


                        <td>
                            ${escapeHTML(
                                prayer.phone || ""
                            )}
                        </td>


                        <td>
                            ${escapeHTML(
                                prayer.request || ""
                            )}
                        </td>


                        <td>
                            ${date}
                        </td>


                        <td>

                            <span class="${statusClass}">
                                ${status}
                            </span>

                        </td>


                        <td>

                            <button
                                class="view"
                                onclick="viewPrayerRequest('${id}')">

                                <i class="fa fa-eye"></i>

                            </button>


                            <button
                                class="edit"
                                onclick="markPrayerAsPrayed('${id}')">

                                <i class="fa fa-check"></i>

                            </button>


                            <button
                                class="delete"
                                onclick="deletePrayerRequest('${id}')">

                                <i class="fa fa-trash"></i>

                            </button>

                        </td>

                    </tr>

                `;

            }
        );

    }

    catch (error) {

        console.error(
            "Error loading prayer requests:",
            error
        );


        prayerTable.innerHTML = `

            <tr>

                <td colspan="6"
                    style="text-align:center;color:red;padding:30px;">

                    Unable to load prayer requests.

                </td>

            </tr>

        `;

    }

}


// ==========================================
// VIEW PRAYER REQUEST
// ==========================================

window.viewPrayerRequest =
    async function (id) {

        try {

            const snapshot =
                await getDocs(
                    collection(
                        db,
                        "prayerRequests"
                    )
                );


            snapshot.forEach(
                function (item) {

                    if (item.id === id) {

                        const prayer =
                            item.data();


                        alert(

                            "Name: " +
                            prayer.name +

                            "\n\nPhone: " +
                            prayer.phone +

                            "\n\nPrayer Request:\n" +
                            prayer.request

                        );

                    }

                }
            );

        }

        catch (error) {

            console.error(error);

        }

    };


// ==========================================
// MARK AS PRAYED
// ==========================================

window.markPrayerAsPrayed =
    async function (id) {

        try {

            await updateDoc(

                doc(
                    db,
                    "prayerRequests",
                    id
                ),

                {
                    status: "Prayed"
                }

            );


            alert(
                "Prayer request marked as prayed for."
            );


            displayPrayerRequests();

        }

        catch (error) {

            console.error(error);


            alert(
                "Unable to update prayer request."
            );

        }

    };


// ==========================================
// DELETE PRAYER REQUEST
// ==========================================

window.deletePrayerRequest =
    async function (id) {

        const confirmDelete =
            confirm(
                "Are you sure you want to delete this prayer request?"
            );


        if (!confirmDelete) {

            return;

        }


        try {

            await deleteDoc(

                doc(
                    db,
                    "prayerRequests",
                    id
                )

            );


            alert(
                "Prayer request deleted."
            );


            displayPrayerRequests();

        }

        catch (error) {

            console.error(error);


            alert(
                "Unable to delete prayer request."
            );

        }

    };


// ==========================================
// SECURITY - ESCAPE HTML
// ==========================================

function escapeHTML(value) {

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


// ==========================================
// START ADMIN DISPLAY
// ==========================================

displayPrayerRequests();