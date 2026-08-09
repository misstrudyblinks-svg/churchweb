// ======================================
// THE CALL PRAYER MINISTRY
// ANNOUNCEMENT MANAGEMENT SYSTEM
// ======================================


// GET ANNOUNCEMENTS

function getAnnouncements(){

    return JSON.parse(
        localStorage.getItem("announcements")
    ) || [];

}




// SAVE ANNOUNCEMENTS

function saveAnnouncements(data){

    localStorage.setItem(
        "announcements",
        JSON.stringify(data)
    );

}




// GENERATE ID

function generateAnnouncementID(){

    let data = getAnnouncements();

    return "ANN" +
    String(data.length + 1)
    .padStart(3,"0");

}





// ======================================
// ADD ANNOUNCEMENT
// ======================================


const announcementForm =
document.querySelector(
".form-container form"
);



if(
announcementForm &&
window.location.pathname.includes("announcements")
){


announcementForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
announcementForm.querySelectorAll(
"input,textarea"
);



let announcement = {


id:
generateAnnouncementID(),


title:
inputs[0].value,


date:
inputs[1].value,


message:
inputs[2].value,


image:
"images/announcement.jpg",


created:
new Date().toLocaleDateString()


};




let announcements =
getAnnouncements();



announcements.push(
announcement
);



saveAnnouncements(
announcements
);



alert(
"Announcement Published Successfully"
);



announcementForm.reset();



displayAnnouncements();



}

);


}








// ======================================
// DISPLAY ADMIN ANNOUNCEMENTS
// ======================================


const announcementTable =
document.querySelector(
".table-container tbody"
);



function displayAnnouncements(){


if(!announcementTable)return;



let announcements =
getAnnouncements();



announcementTable.innerHTML="";



announcements.forEach(item=>{


announcementTable.innerHTML += `


<tr>


<td>

${item.title}

</td>


<td>

${item.date}

</td>


<td>

${item.message}

</td>


<td>


<button class="delete"
onclick="deleteAnnouncement('${item.id}')">


<i class="fa fa-trash"></i>


</button>


</td>



</tr>


`;



});


}



displayAnnouncements();







// ======================================
// DELETE ANNOUNCEMENT
// ======================================


function deleteAnnouncement(id){


let announcements =
getAnnouncements();



announcements =
announcements.filter(

item=>item.id !== id

);



saveAnnouncements(
announcements
);



displayAnnouncements();



alert(
"Announcement Deleted"
);


}







// ======================================
// DISPLAY ON HOMEPAGE
// ======================================


const announcementSection =
document.querySelector(
".announcement"
);



function loadHomeAnnouncements(){


if(!announcementSection)return;



let announcements =
getAnnouncements();



let box =
announcementSection.querySelector(
"p"
);



if(!box)return;



box.innerHTML="";



announcements.forEach(item=>{


box.innerHTML += `


<div>


<h3>

${item.title}

</h3>


<p>

${item.message}

</p>


<small>

${item.date}

</small>


</div>


<br>


`;



});


}



loadHomeAnnouncements();







// ======================================
// DASHBOARD COUNT
// ======================================


const dashboardCards =
document.querySelectorAll(
".card h2"
);



if(dashboardCards.length > 4){


dashboardCards[4].innerHTML =
getAnnouncements().length;


}