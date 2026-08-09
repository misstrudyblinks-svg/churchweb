// ==========================================
// THE CALL PRAYER MINISTRY
// MAIN SYSTEM CONTROLLER
// ==========================================



// ==========================================
// ADMIN LOGIN SYSTEM
// ==========================================


const loginForm =
document.querySelector(
".login-box form"
);



if(loginForm){


loginForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
loginForm.querySelectorAll(
"input"
);



let username =
inputs[0].value;


let password =
inputs[1].value;



// DEFAULT ADMIN ACCOUNT

if(
username === "admin" &&
password === "admin123"
){


localStorage.setItem(
"adminLogin",
"true"
);



alert(
"Login Successful"
);



window.location.href =
"dashboard.html";



}

else{


alert(
"Invalid Username or Password"
);


}



}

);


}







// ==========================================
// PROTECT ADMIN PAGES
// ==========================================


const adminPages=[


"dashboard.html",

"members.html",

"register-member.html",

"events.html",

"sermons.html",

"gallery.html",

"announcements.html",

"prayer-requests.html",

"settings.html"


];



let currentPage =
window.location.pathname;



adminPages.forEach(page=>{


if(
currentPage.includes(page)
){


let login =
localStorage.getItem(
"adminLogin"
);



if(login !== "true"){


window.location.href =
"login.html";


}



}



});








// ==========================================
// LOGOUT SYSTEM
// ==========================================


const logout =
document.querySelector(
'a[href="login.html"]'
);



if(logout){


logout.addEventListener(
"click",

function(){


localStorage.removeItem(
"adminLogin"
);



}

);


}








// ==========================================
// DATABASE INITIALIZATION
// ==========================================



if(
!localStorage.getItem("members")
){


localStorage.setItem(
"members",
JSON.stringify([])
);


}



if(
!localStorage.getItem("events")
){


localStorage.setItem(
"events",
JSON.stringify([])
);


}



if(
!localStorage.getItem("sermons")
){


localStorage.setItem(
"sermons",
JSON.stringify([])
);


}



if(
!localStorage.getItem("gallery")
){


localStorage.setItem(
"gallery",
JSON.stringify([])
);


}



if(
!localStorage.getItem("announcements")
){


localStorage.setItem(
"announcements",
JSON.stringify([])
);


}



if(
!localStorage.getItem("prayerRequests")
){


localStorage.setItem(
"prayerRequests",
JSON.stringify([])
);


}





// ==========================================
// AUTO ACTIVE PAGE LINK
// ==========================================


let links =
document.querySelectorAll(
".menu a"
);



links.forEach(link=>{


if(
window.location.href.includes(
link.getAttribute("href")
)
){


link.parentElement.classList.add(
"active"
);


}



});





// ==========================================
// CURRENT YEAR FOOTER
// ==========================================


const footerYear =
document.querySelector(
"footer p"
);



if(footerYear){


footerYear.innerHTML =
"© " +
new Date().getFullYear() +
" All Rights Reserved";


}