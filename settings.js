// ==========================================
// THE CALL PRAYER MINISTRY
// FIRESTORE SETTINGS SYSTEM
// ==========================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";

import {
    getFirestore,
    doc,
    getDoc,
    setDoc
} from
"https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";


// ==========================================
// FIREBASE CONFIGURATION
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


// Initialize Firebase

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);


// ==========================================
// SETTINGS DOCUMENT
// ==========================================

const settingsRef = doc(
    db,
    "settings",
    "church"
);


// ==========================================
// LOAD SETTINGS
// ==========================================

async function loadSettings() {

    try {

        const snapshot = await getDoc(settingsRef);


        if (!snapshot.exists()) {

            console.log("No church settings found yet.");

            return;

        }


        const settings = snapshot.data();


        document.getElementById("churchName").value =
            settings.churchName || "";


        document.getElementById("pastor").value =
            settings.pastor || "";


        document.getElementById("pastorPosition").value =
            settings.pastorPosition || "";


        document.getElementById("vision").value =
            settings.vision || "";


        document.getElementById("mission").value =
            settings.mission || "";


        document.getElementById("sundayService").value =
            settings.sundayService || "";


        document.getElementById("prayerMeeting").value =
            settings.prayerMeeting || "";


        document.getElementById("phone").value =
            settings.phone || "";


        document.getElementById("email").value =
            settings.email || "";


        document.getElementById("address").value =
            settings.address || "";


        console.log("Church settings loaded.");

    }

    catch (error) {

        console.error(
            "Error loading church settings:",
            error
        );

        alert(
            "Unable to load church settings."
        );

    }

}


// ==========================================
// COMPRESS LOGO
// ==========================================

function compressImage(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();


        reader.onload = function(event) {

            const image = new Image();


            image.onload = function() {

                const canvas =
                    document.createElement("canvas");


                const maxWidth = 500;

                const maxHeight = 500;


                let width = image.width;

                let height = image.height;


                if (width > maxWidth) {

                    height =
                        height * maxWidth / width;

                    width = maxWidth;

                }


                if (height > maxHeight) {

                    width =
                        width * maxHeight / height;

                    height = maxHeight;

                }


                canvas.width = width;

                canvas.height = height;


                const context =
                    canvas.getContext("2d");


                context.drawImage(
                    image,
                    0,
                    0,
                    width,
                    height
                );


                const compressedImage =
                    canvas.toDataURL(
                        "image/jpeg",
                        0.75
                    );


                resolve(compressedImage);

            };


            image.onerror = reject;


            image.src = event.target.result;

        };


        reader.onerror = reject;


        reader.readAsDataURL(file);

    });

}


// ==========================================
// SAVE SETTINGS
// ==========================================

const settingsForm =
    document.querySelector(".form-container form");


if (settingsForm) {

    settingsForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const saveButton =
                settingsForm.querySelector(".save");


            saveButton.disabled = true;

            saveButton.innerHTML =
                '<i class="fa fa-spinner fa-spin"></i> Saving...';


            try {

                // Get existing settings first
                const existing =
                    await getDoc(settingsRef);


                let currentSettings =
                    existing.exists()
                        ? existing.data()
                        : {};


                // ==================================
                // GET FORM VALUES
                // ==================================

                const churchName =
                    document.getElementById(
                        "churchName"
                    ).value.trim();


                const pastor =
                    document.getElementById(
                        "pastor"
                    ).value.trim();


                const pastorPosition =
                    document.getElementById(
                        "pastorPosition"
                    ).value.trim();


                const vision =
                    document.getElementById(
                        "vision"
                    ).value.trim();


                const mission =
                    document.getElementById(
                        "mission"
                    ).value.trim();


                const sundayService =
                    document.getElementById(
                        "sundayService"
                    ).value.trim();


                const prayerMeeting =
                    document.getElementById(
                        "prayerMeeting"
                    ).value.trim();


                const phone =
                    document.getElementById(
                        "phone"
                    ).value.trim();


                const email =
                    document.getElementById(
                        "email"
                    ).value.trim();


                const address =
                    document.getElementById(
                        "address"
                    ).value.trim();


                // ==================================
                // BUILD SETTINGS
                // ==================================

                const settings = {

                    churchName,

                    pastor,

                    pastorPosition,

                    vision,

                    mission,

                    sundayService,

                    prayerMeeting,

                    phone,

                    email,

                    address,

                    logo:
                        currentSettings.logo || "",

                    updatedAt:
                        new Date().toISOString()

                };


                // ==================================
                // LOGO
                // ==================================

                const logoInput =
                    document.getElementById(
                        "churchLogo"
                    );


                if (
                    logoInput &&
                    logoInput.files &&
                    logoInput.files.length > 0
                ) {

                    const file =
                        logoInput.files[0];


                    // Limit original upload
                    if (
                        file.size >
                        5 * 1024 * 1024
                    ) {

                        alert(
                            "Please choose a logo smaller than 5MB."
                        );

                        throw new Error(
                            "Logo too large"
                        );

                    }


                    settings.logo =
                        await compressImage(file);

                }


                // ==================================
                // SAVE TO FIRESTORE
                // ==================================

                await setDoc(
                    settingsRef,
                    settings
                );


                alert(
                    "Church settings saved successfully!"
                );


                console.log(
                    "Settings saved:",
                    settings
                );

            }

            catch (error) {

                console.error(
                    "Settings save error:",
                    error
                );


                if (
                    error.message !==
                    "Logo too large"
                ) {

                    alert(
                        "Failed to save settings. Check your Firebase connection and Firestore rules."
                    );

                }

            }

            finally {

                saveButton.disabled = false;

                saveButton.innerHTML =
                    '<i class="fa fa-save"></i> Save Settings';

            }

        }
    );

}


// ==========================================
// START
// ==========================================

loadSettings();