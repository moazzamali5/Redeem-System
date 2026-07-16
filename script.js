// Import the functions you need from the SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, get, ref } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { getStorage, ref as storageRef, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDjOqfK9295wCN3qDQmDfX7hlrpAVzWIxI",
  authDomain: "rdeem-code-453eb.firebaseapp.com",
  projectId: "rdeem-code-453eb",
  storageBucket: "rdeem-code-453eb.firebasestorage.app", // Use correct pattern
  messagingSenderId: "923002610880",
  appId: "1:923002610880:web:c7710cc5b66bc9df2a7925"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const storage = getStorage(app);

console.log("Firebase Database and Storage Initialized", db, storage);

// Function to format timestamp to a readable date and time
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString(); // Convert to a readable date and time format
}

// Function to fetch and display the image for a redeem code
async function fetchAndDisplayImage(redeemCode) {
    try {
        const dbRef = ref(db, `${redeemCode}/imagePath`); // Retrieve saved image path
        const snapshot = await get(dbRef);

        if (snapshot.exists()) {
            const imagePath = snapshot.val(); // Get the saved path
            const imageRef = storageRef(storage, imagePath);

            // Get the download URL for the image
            const imageUrl = await getDownloadURL(imageRef);
            console.log("Image URL:", imageUrl); // Debugging log

            // Display the image in the container
            const imageContainer = document.getElementById('image-container');
            imageContainer.innerHTML = `<img src="${imageUrl}" alt="Image for ${redeemCode}" style="max-width: 100%; height: auto;"/>`;
            imageContainer.style.display = 'block';
        } else {
            console.error("Image path not found in database.");
            alert("No image found for the specified redeem code.");
        }
    } catch (error) {
        console.error("Error fetching image:", error);
        alert("Unable to fetch the image for the completed status.");
    }
}

// Function to check the status of the redeem code
function checkStatus() {
    let redeemCode = document.getElementById('redeem-code').value.trim().replace(/\s+/g, '');

    if (!redeemCode) {
        alert("Please enter a valid redeem code.");
        return;
    }

    const codeRef = ref(db, redeemCode);

    get(codeRef).then((snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            const status = data.status;
            const initiated = data.initiated;
            const processed = data.processed;
            const completed = data.completed;

            document.getElementById('initiated').style.display = 'none';
            document.getElementById('processing').style.display = 'none';
            document.getElementById('completed').style.display = 'none';
            document.getElementById('image-container').style.display = 'none';

            const initiatedDate = initiated ? formatTimestamp(initiated) : "N/A";
            const processedDate = processed ? formatTimestamp(processed) : "N/A";
            const completedDate = completed ? formatTimestamp(completed) : "N/A";

            if (status === 0) {
                alert("Your Redeem code is not yet activated.");
            } else if (status === 1) {
                document.getElementById('initiated').style.display = 'block';
                document.querySelector('#initiated .active').innerHTML = `Initiated<br>(Your redeem code was received at ${initiatedDate})`;
            } else if (status === 2) {
                document.getElementById('processing').style.display = 'block';
                document.querySelector('#processing .initiated').innerHTML = `Initiated<br>(Your redeem code was received at ${initiatedDate})`;
                document.querySelector('#processing .active').innerHTML = `Processing<br>(The supply team created your account at ${processedDate})`;
            } else if (status === 3) {
                document.getElementById('completed').style.display = 'block';
                document.querySelector('#completed .initiated').innerHTML = `Initiated<br>(Your redeem code was received at ${initiatedDate})`;
                document.querySelector('#completed .processed').innerHTML = `Processing<br>(The supply team created your account at ${processedDate})`;
                document.querySelector('#completed .active').innerHTML = `Completed<br>(Your order was delivered at ${completedDate})`;

                // Fetch and display the image
                fetchAndDisplayImage(redeemCode);
            } else {
                alert("Unknown status value.");
            }
        } else {
            alert("There is no record for this Redeem Code.");
        }
    }).catch((error) => {
        console.error("Error fetching data:", error);
        alert("Error retrieving data from database.");
    });
}

// Attach the function to the window object so it's globally available
window.checkStatus = checkStatus;
