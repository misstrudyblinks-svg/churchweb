// ===============================
// THE CALL PRAYER MINISTRY
// DATABASE INITIALIZATION
// ===============================

(function () {

    function createDatabase(key, value) {

        if (localStorage.getItem(key) === null) {

            localStorage.setItem(key, JSON.stringify(value));

        }

    }

    createDatabase("admin", {
        username: "admin",
        password: "admin123",
        name: "Administrator"
    });

    createDatabase("members", []);

    createDatabase("events", []);

    createDatabase("sermons", []);

    createDatabase("gallery", []);

    createDatabase("announcements", []);

    createDatabase("prayerRequests", []);

    createDatabase("settings", {

        churchName: "The Call Prayer Ministry",

        pastor: "",

        phone: "",

        email: "",

        address: ""

    });

})();



// ======================================
// THE CALL PRAYER MINISTRY
// MEMBER MANAGEMENT SYSTEM
// ======================================


// GET MEMBERS FROM DATABASE

function getMembers(){

    return JSON.parse(localStorage.getItem("members")) || [];

}



// SAVE MEMBERS

function saveMembers(members){

    localStorage.setItem(
        "members",
        JSON.stringify(members)
    );

}



// GENERATE MEMBER ID

function generateMemberID(){

    let members = getMembers();

    let number = members.length + 1;

    return "TCPM" + String(number).padStart(3,"0");

}




// ======================================
// REGISTER MEMBER
// ======================================


const memberForm = document.querySelector(".form-container form");


if(memberForm && window.location.pathname.includes("register-member")){


memberForm.addEventListener("submit",function(e){


e.preventDefault();



const inputs = memberForm.querySelectorAll(
"input,select,textarea"
);



let member = {


id: generateMemberID(),


name: inputs[1].value,


gender: inputs[2].value,


dob: inputs[3].value,


phone: inputs[4].value,


email: inputs[5].value,


occupation: inputs[6].value,


marital: inputs[7].value,


ministry: inputs[8].value,


joined: inputs[9].value,


address: inputs[10].value,


photo:"images/member.jpg",


date:new Date().toLocaleDateString()


};



let members=getMembers();



members.push(member);



saveMembers(members);



alert("Member Registered Successfully");



memberForm.reset();



window.location.href="members.html";



});

}


// ======================================
// DISPLAY MEMBERS
// ======================================


const memberTable = document.querySelector(
".table-container tbody"
);



function displayMembers(){


if(!memberTable)return;



let members=getMembers();



memberTable.innerHTML="";



members.forEach(member=>{


memberTable.innerHTML += `


<tr>


<td>

<img src="${member.photo}" class="member-img">

</td>


<td>

${member.id}

</td>


<td>

${member.name}

</td>


<td>

${member.gender}

</td>


<td>

${member.phone}

</td>


<td>

${member.ministry}

</td>


<td>


<button class="view">

<i class="fa fa-eye"></i>

</button>



<button class="delete"
onclick="deleteMember('${member.id}')">


<i class="fa fa-trash"></i>


</button>


</td>



</tr>


`;


});


}



displayMembers();





// ======================================
// DELETE MEMBER
// ======================================


function deleteMember(id){


let members=getMembers();



members = members.filter(

member => member.id !== id

);



saveMembers(members);



displayMembers();



alert("Member Deleted");


}







// ======================================
// SEARCH MEMBERS
// ======================================


const searchBox=document.querySelector(
".search-box input"
);



if(searchBox){


searchBox.addEventListener(
"keyup",

function(){


let value=this.value.toLowerCase();



let rows=document.querySelectorAll(
".table-container tbody tr"
);



rows.forEach(row=>{


let text=row.innerText.toLowerCase();



row.style.display =
text.includes(value)
?
""
:
"none";



});


}

);


}




// ======================================
// DASHBOARD MEMBER COUNT
// ======================================


const memberCount=document.querySelector(
".card h2"
);



if(memberCount){


memberCount.innerHTML =
getMembers().length;


}



// ======================================
// THE CALL PRAYER MINISTRY
// EVENT MANAGEMENT SYSTEM
// ======================================


// GET EVENTS DATABASE

function getEvents(){

    return JSON.parse(
        localStorage.getItem("events")
    ) || [];

}



// SAVE EVENTS

function saveEvents(events){

    localStorage.setItem(
        "events",
        JSON.stringify(events)
    );

}



// GENERATE EVENT ID

function generateEventID(){

    let events = getEvents();

    return "EVT" + 
    String(events.length + 1).padStart(3,"0");

}




// ======================================
// ADD EVENT
// ======================================


const eventForm = document.querySelector(
".form-container form"
);



if(eventForm && window.location.pathname.includes("events")){


eventForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
eventForm.querySelectorAll(
"input,textarea"
);



let event = {


id:generateEventID(),


title:inputs[0].value,


date:inputs[1].value,


time:inputs[2].value,


venue:inputs[3].value,


description:inputs[4].value,


image:"images/event.jpg",


created:
new Date().toLocaleDateString()


};




let events=getEvents();



events.push(event);



saveEvents(events);



alert("Event Added Successfully");



eventForm.reset();



displayEvents();



}

);


}





// ======================================
// DISPLAY EVENTS IN ADMIN
// ======================================


const eventTable =
document.querySelector(
".table-container tbody"
);



function displayEvents(){


if(!eventTable)return;



let events=getEvents();



eventTable.innerHTML="";



events.forEach(event=>{


eventTable.innerHTML +=`



<tr>


<td>

<img src="${event.image}" class="event-img">

</td>



<td>

${event.title}

</td>



<td>

${event.date}

</td>



<td>

${event.time}

</td>



<td>

${event.venue}

</td>



<td>


<button class="delete"
onclick="deleteEvent('${event.id}')">


<i class="fa fa-trash"></i>


</button>



</td>



</tr>


`;



});


}



displayEvents();






// ======================================
// DELETE EVENT
// ======================================


function deleteEvent(id){


let events=getEvents();



events = events.filter(

event=>event.id !== id

);



saveEvents(events);



displayEvents();



alert("Event Removed");


}







// ======================================
// DISPLAY EVENTS ON HOMEPAGE
// ======================================


const homeEvents =
document.querySelector(
"#events"
);



function loadHomeEvents(){


if(!homeEvents)return;



let events=getEvents();



let container =
homeEvents.querySelector(
".event-card"
);



if(!container)return;



container.innerHTML="";



events.forEach(event=>{


container.innerHTML +=`


<div class="event-card">


<h3>

${event.title}

</h3>



<p>

📅 ${event.date}

</p>



<p>

⏰ ${event.time}

</p>



<p>

📍 ${event.venue}

</p>



<p>

${event.description}

</p>



</div>


`;



});


}



loadHomeEvents();





// ======================================
// DASHBOARD EVENT COUNT
// ======================================


const dashboardCards =
document.querySelectorAll(
".card h2"
);



if(dashboardCards.length > 1){


dashboardCards[1].innerHTML =
getEvents().length;


}



// ======================================
// THE CALL PRAYER MINISTRY
// SERMON MANAGEMENT SYSTEM
// ======================================


// GET SERMONS

function getSermons(){

    return JSON.parse(
        localStorage.getItem("sermons")
    ) || [];

}



// SAVE SERMONS

function saveSermons(sermons){

    localStorage.setItem(
        "sermons",
        JSON.stringify(sermons)
    );

}



// GENERATE SERMON ID

function generateSermonID(){

    let sermons = getSermons();

    return "SER" +
    String(sermons.length + 1).padStart(3,"0");

}




// ======================================
// ADD SERMON
// ======================================


const sermonForm =
document.querySelector(
".form-container form"
);



if(
sermonForm &&
window.location.pathname.includes("sermons")
){


sermonForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
sermonForm.querySelectorAll(
"input,textarea,select"
);



let sermon = {


id:generateSermonID(),


title:inputs[0].value,


preacher:inputs[1].value,


date:inputs[2].value,


category:inputs[3].value,


description:inputs[4].value,


video:inputs[6] ? inputs[6].value : "",


created:
new Date().toLocaleDateString()


};




let sermons =
getSermons();



sermons.push(sermon);



saveSermons(sermons);



alert(
"Sermon Published Successfully"
);



sermonForm.reset();



displaySermons();


}

);


}





// ======================================
// DISPLAY SERMONS IN ADMIN
// ======================================


const sermonTable =
document.querySelector(
".table-container tbody"
);



function displaySermons(){


if(!sermonTable)return;



let sermons =
getSermons();



sermonTable.innerHTML="";



sermons.forEach(sermon=>{


sermonTable.innerHTML += `


<tr>


<td>
${sermon.title}
</td>


<td>
${sermon.preacher}
</td>


<td>
${sermon.date}
</td>


<td>
${sermon.category}
</td>


<td>


<button class="view">

<i class="fa fa-eye"></i>

</button>



<button class="delete"
onclick="deleteSermon('${sermon.id}')">


<i class="fa fa-trash"></i>


</button>



</td>


</tr>


`;



});


}



displaySermons();







// ======================================
// DELETE SERMON
// ======================================


function deleteSermon(id){


let sermons =
getSermons();



sermons =
sermons.filter(
sermon=>sermon.id !== id
);



saveSermons(sermons);



displaySermons();



alert(
"Sermon Deleted"
);


}







// ======================================
// DISPLAY SERMONS ON HOMEPAGE
// ======================================


const sermonSection =
document.querySelector(
"#sermons"
);



function loadHomeSermons(){


if(!sermonSection)return;



let sermons =
getSermons();



let box =
sermonSection.querySelector(
".sermon-card"
);



if(!box)return;



box.innerHTML="";



sermons.forEach(sermon=>{


box.innerHTML += `


<div class="sermon-card">


<h3>

${sermon.title}

</h3>


<p>

Preacher: ${sermon.preacher}

</p>


<p>

Category: ${sermon.category}

</p>



<p>

${sermon.description}

</p>



<a href="${sermon.video}"
target="_blank">


<button>

Watch Sermon

</button>


</a>



</div>


`;



});


}



loadHomeSermons();







// ======================================
// DASHBOARD SERMON COUNT
// ======================================


const cards =
document.querySelectorAll(
".card h2"
);



if(cards.length > 3){


cards[3].innerHTML =
getSermons().length;


}


// ======================================
// THE CALL PRAYER MINISTRY
// GALLERY MANAGEMENT SYSTEM
// ======================================


// GET GALLERY DATA

function getGallery(){

    return JSON.parse(
        localStorage.getItem("gallery")
    ) || [];

}



// SAVE GALLERY

function saveGallery(images){

    localStorage.setItem(
        "gallery",
        JSON.stringify(images)
    );

}




// GENERATE IMAGE ID

function generateGalleryID(){

    let gallery = getGallery();

    return "IMG" +
    String(gallery.length + 1)
    .padStart(3,"0");

}






// ======================================
// ADD GALLERY IMAGE
// ======================================


const galleryForm =
document.querySelector(
".form-container form"
);



if(
galleryForm &&
window.location.pathname.includes("gallery")
){


galleryForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
galleryForm.querySelectorAll(
"input,select,textarea"
);



let file =
inputs[3].files[0];



if(!file){

alert(
"Please select an image"
);

return;

}




let reader =
new FileReader();



reader.onload=function(){



let image = {


id:generateGalleryID(),


title:inputs[0].value,


category:inputs[1].value,


description:inputs[2].value,


image:reader.result,


date:
new Date().toLocaleDateString()


};




let gallery =
getGallery();



gallery.push(image);



saveGallery(gallery);



alert(
"Image Uploaded Successfully"
);



galleryForm.reset();



displayGallery();



};



reader.readAsDataURL(file);



}

);


}







// ======================================
// DISPLAY ADMIN GALLERY
// ======================================


const galleryContainer =
document.querySelector(
".gallery-grid"
);



function displayGallery(){


if(!galleryContainer)return;



let gallery =
getGallery();



galleryContainer.innerHTML="";



gallery.forEach(item=>{


galleryContainer.innerHTML += `


<div class="gallery-card">


<img src="${item.image}">



<div class="gallery-info">


<h3>

${item.title}

</h3>



<button class="delete"
onclick="deleteImage('${item.id}')">


<i class="fa fa-trash"></i>

Delete


</button>



</div>


</div>


`;



});


}



displayGallery();






// ======================================
// DELETE IMAGE
// ======================================


function deleteImage(id){


let gallery =
getGallery();



gallery =
gallery.filter(
image=>image.id !== id
);



saveGallery(gallery);



displayGallery();



alert(
"Image Deleted"
);


}







// ======================================
// DISPLAY GALLERY ON HOMEPAGE
// ======================================


const homeGallery =
document.querySelector(
"#gallery .gallery"
);



function loadHomeGallery(){


if(!homeGallery)return;



let gallery =
getGallery();



homeGallery.innerHTML="";



gallery.forEach(item=>{


homeGallery.innerHTML += `


<img src="${item.image}"
alt="${item.title}">


`;



});


}



loadHomeGallery();



