// ======================================
// THE CALL PRAYER MINISTRY
// PRAYER REQUEST MANAGEMENT SYSTEM
// ======================================



// GET PRAYER REQUESTS

function getPrayerRequests(){

    return JSON.parse(
        localStorage.getItem("prayerRequests")
    ) || [];

}




// SAVE REQUESTS

function savePrayerRequests(data){

    localStorage.setItem(
        "prayerRequests",
        JSON.stringify(data)
    );

}




// GENERATE ID

function generatePrayerID(){

    let requests =
    getPrayerRequests();


    return "PR" +
    String(requests.length + 1)
    .padStart(3,"0");

}





// ======================================
// SUBMIT PRAYER REQUEST FROM HOMEPAGE
// ======================================


const prayerForm =
document.querySelector(
".prayer form"
);



if(prayerForm){


prayerForm.addEventListener(
"submit",

function(e){


e.preventDefault();



const inputs =
prayerForm.querySelectorAll(
"input,textarea"
);



let request = {


id:
generatePrayerID(),


name:
inputs[0].value,


phone:
inputs[1].value,


message:
inputs[2].value,


status:
"Pending",


date:
new Date().toLocaleDateString()


};




let requests =
getPrayerRequests();



requests.push(request);



savePrayerRequests(
requests
);



alert(
"Your prayer request has been submitted"
);



prayerForm.reset();



}

);


}








// ======================================
// DISPLAY REQUESTS IN ADMIN
// ======================================


const prayerTable =
document.querySelector(
".table-container tbody"
);



function displayPrayerRequests(){


if(!prayerTable)return;



let requests =
getPrayerRequests();



prayerTable.innerHTML="";



requests.forEach(item=>{


prayerTable.innerHTML += `


<tr>


<td>

${item.name}

</td>


<td>

${item.phone}

</td>


<td>

${item.message}

</td>


<td>

${item.date}

</td>


<td>


<span class="pending">

${item.status}

</span>


</td>


<td>


<button class="edit"
onclick="completePrayer('${item.id}')">


<i class="fa fa-check"></i>


</button>



<button class="delete"
onclick="deletePrayer('${item.id}')">


<i class="fa fa-trash"></i>


</button>



</td>


</tr>


`;



});


}



displayPrayerRequests();







// ======================================
// MARK AS COMPLETED
// ======================================


function completePrayer(id){


let requests =
getPrayerRequests();



requests.forEach(item=>{


if(item.id === id){

item.status =
"Completed";

}


});



savePrayerRequests(
requests
);



displayPrayerRequests();


}








// ======================================
// DELETE REQUEST
// ======================================


function deletePrayer(id){


let requests =
getPrayerRequests();



requests =
requests.filter(

item=>item.id !== id

);



savePrayerRequests(
requests
);



displayPrayerRequests();



alert(
"Prayer Request Deleted"
);


}







// ======================================
// DASHBOARD COUNT
// ======================================


const cards =
document.querySelectorAll(
".card h2"
);



if(cards.length > 2){


cards[2].innerHTML =
getPrayerRequests().length;


}