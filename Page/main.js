
const pages = ["Add-page", "Mod-page", "Del-page"];
const selectores = ["Add-Page-selector", "Mod-Page-selector", "Del-Page-selector"];

function ChangePage(Page_id, Page_selector_id) {

    // Selector
    ClickedSelector = document.getElementById(Page_selector_id);
    let Selector = "";
    let SelectorId = "";

    for (let i = 0; i < pages.length; i++) {
        SelectorId = selectores.at(i);
        Selector = document.getElementById(SelectorId);

        if (Selector == ClickedSelector) {
            Selector.className = "Page-selector clicked";
            console.log("Selector " + Selector.id + " is clicked");

        } else {
            Selector.className = "Page-selector not-clicked";
            console.log("Selector " + Selector.id + " is not-clicked");
        }
    }
    
    // Pages
    let Page = "";
    let PageId = "";
    next_page = document.getElementById(Page_id);

    for (let i = 0; i < pages.length; i++) {
        PageId = pages.at(i);
        Page = document.getElementById(PageId);

        if (Page == next_page) {
            Page.className = Page.id + " Page show";
            console.log("Page " + Page.id + " is shown");

        } else {
            Page.className = Page.id + " Page hide";
            console.log("Page " + Page.id + " is hidden");
        }
    };
    
    return next_page;
}


// API calls

const RAW_API_URL = "http://127.0.0.1:5002/dessins/";

async function fetchAPI(startID, endID) {
    // Defines the API URL
    let API_URL = "";
    API_URL = RAW_API_URL + "get/" + startID + "-" + endID;

    try {
        // Call the API
        const res  = await fetch(API_URL);
        const data = await res.json();
        // const jsonString = JSON.stringify(data, null, 2);

        // Show the content of the call
        const container = document.getElementById("API_response");
        container.innerHTML = ""; 

        // Go on each item of data
        data.forEach(dessin => {
            // Creat a new line
            const line = document.createElement("p");
            
            // Change the content
            line.textContent = `Dessin ID: ${dessin.id} - Nom: ${dessin.titre}`; 
            
            // Put the new line in the container
            container.appendChild(line);
        });

    } catch (e) {
        console.error("Error while fetching data from", API_URL, ",", e.message);
        document.getElementById("API_response").textContent = "Error: " + e.message;
  }
}

async function putAPI() {
    let API_URL = "";
    API_URL = RAW_API_URL + "put/";

    try {
        let titre = document.getElementById("Mod-form-input-title").value;
        let img_url = document.getElementById("Mod-form-input-url").value;
        let description = document.getElementById("Mod-form-input-description").value;
        let raw_categories = document.getElementById("Mod-form-input-category").value;
        let dessin_id = document.getElementById("Mod-form-input-id").value;

        API_URL = API_URL + dessin_id;
        
        let categories = raw_categories
            .split(",") // Remove all the coma
            .map(cat => cat.trim()) // Clean the spaces
            .filter(cat => cat !== ""); // Ignore empty element

        let option = {
            "titre": titre,
            "url": img_url,
            "description": description,
            "categories": categories
        }

        const res  = await fetch(API_URL, {
            method: "PUT",
            headers:  {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(option),
        });

        const data = await res.json();

        console.log("Data from post:", data)
    } catch (e) {
        console.error("Error while puting data to", API_URL, ",", e.message);
        document.getElementById("API_response").textContent = "Error: " + e.message;
  }
}

async function postAPI() {
    let API_URL = "";
    API_URL = RAW_API_URL + "post/";

    try {
        let titre = document.getElementById("Add-form-input-title").value;
        let img_url = document.getElementById("Add-form-input-url").value;
        let description = document.getElementById("Add-form-input-description").value;
        let raw_categories = document.getElementById("Add-form-input-category").value;

        
        let categories = raw_categories
            .split(",") // Remove all the coma
            .map(cat => cat.trim()) // Clean the spaces
            .filter(cat => cat !== ""); // Ignore empty element

        let option = {
            "titre": titre,
            "url": img_url,
            "description": description,
            "categories": categories
        }

        const res  = await fetch(API_URL, {
            method: "POST",
            headers:  {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(option),
        });

        const data = await res.json();

        console.log("Data from post:", data)
    } catch (e) {
        console.error("Error while posting data to", API_URL, ",", e.message);
        document.getElementById("API_response").textContent = "Error: " + e.message;
  }
}

async function deleteAPI() {
    let API_URL = "";
    API_URL = RAW_API_URL + "delete/";

    try {
        let dessin_id = document.getElementById("Del-form-input-id").value;

        API_URL = API_URL + dessin_id;

        const res  = await fetch(API_URL, {
            method: "DELETE",
            headers:  {
                "Content-Type": "application/json",
            },
        });

        const data = await res.json();

        console.log("Data from delete:", data)
    } catch (e) {
        console.error("Error while deleting data to", API_URL, ",", e.message);
        document.getElementById("API_response").textContent = "Error: " + e.message;
  }
}


// Event listener for all button
const AddBtn = document.getElementById("Add-form-button");
const ModBtn = document.getElementById("Mod-form-button");
const DelBtn = document.getElementById("Del-form-button");

AddBtn.addEventListener("click", () => {
    postAPI()
})

ModBtn.addEventListener("click", () => {
    putAPI()
})

DelBtn.addEventListener("click", () => {
    deleteAPI()
})
