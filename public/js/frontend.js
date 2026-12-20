import {RegisterValidation, LoginValidation, EnterPost } from './modules/inputvalidation.js';
import { DisplayPosts, ClickFollow, ClickLike, CheckCharCount, Summarise } from './modules/posthandler.js';
import { DeleteSession, ReadSession } from './modules/sessionhandler.js';
import { DisplayProfile } from './modules/profilehandler.js';
import { Searcher } from './modules/searchhandler.js';
import { GetDocument } from './modules/storagehandler.js';
import { SearchGame } from './modules/gamebrainhandler.js';
import { SearchCard } from './modules/cardtrackerhandler.js';
import { Chatbotter } from './modules/chatbothandler.js';

class Page{
    /**Creates a page element
     * @param {string} id 
     */
    constructor(id)
    {
        this.id = id + "Page";
        this.element = document.getElementById(this.id);
    }
}

//Initialising the different pages with their IDs
const loginPage = new Page("Login");
const registerPage = new Page("Register");
const mainPage = new Page("Main");
const profilePage = new Page("Profile");
const aboutPage = new Page("About");
const postPage = new Page("Post");
const settingsPage = new Page("Settings");
const searchPage = new Page("Search");
const gamePage = new Page("Game");

let pages = [ loginPage, registerPage, mainPage, profilePage, aboutPage, postPage, settingsPage, searchPage, gamePage ];

//Various functions called in index.html using HTML events like onclick
window.onload = Init;
window.Register = Register;
window.ChangePage = ChangePage;
window.Login = Login;
window.CreatePost = CreatePost;
window.ClickFollow = ClickFollow;
window.ClickLike = ClickLike;
window.ToggleMode = ToggleMode;
window.GoToProfile = GoToProfile;
window.SearchUser = SearchUser;
window.ChangeFeed = ChangeFeed;
window.Summarise = Summarise;
window.GameSearch = GameSearch;
window.CardSearch = CardSearch;
window.Redirect = Redirect;
window.ChangeTab = ChangeTab;
window.Chatbot = Chatbot;
window.ConfirmLogout = ConfirmLogout;
/**
 * 
 * @param {string} newPage - Name of page to go to
 */
function ChangePage(pageName, logout = false)
{
    pages.forEach(page => {
        page.element.style.display = "none";
    });

    let newPage = GetPage(pageName);
    
    if (["MainPage", "ProfilePage", "PostPage", "SearchPage", "SettingsPage", "AboutPage", "GamePage"].includes(pageName))
    {
        ReadSession().then(x => {
            newPage.element.style.display = "block";
            DynamicPages(newPage);
        });
    }
    else newPage.element.style.display = "block";

    if (logout) DeleteSession();
}

/**
 * Unique operations for each page
 * @param {Page} page 
 */
function DynamicPages(page)
{
    switch(page.id)
    {
        case "MainPage":
            document.getElementById("PostsArea").innerHTML = "";
            DisplayPosts(10);
            DisplayRightProfile("mainRightProfile");
            break;
        case "ProfilePage":
            DisplayRightProfile("profileRightProfile");
            document.getElementById("ProfilePostsContainer").innerHTML = "";
            ReadSession().then(loggedInUsername => {
                DisplayProfile(loggedInUsername);
                DisplayPosts(10, loggedInUsername, "ProfilePostsContainer", true, "Profile");
            });
            break;
        case "PostPage":
            CheckCharCount("createPostTitle", "titleCnt", 64);
            CheckCharCount("createPostBody", "bodyCnt", 1024);
            DisplayRightProfile("postRightProfile");
            break;
        case "AboutPage":
            DisplayRightProfile("aboutRightProfile");
            break;
        case "SearchPage":
            DisplayRightProfile("searchRightProfile");
            break;
        case "SettingsPage":
            DisplayRightProfile("settingsRightProfile");
            break;
        case "GamePage":
            DisplayRightProfile("gameRightProfile");
            ChangeTab("SearchGame");
            break;
        default:
            break;
    }
}

/**Gets matching Page from pageName */
function GetPage(pageName)
{
    let pageFound;
    pages.forEach(page => {
        if (page.id == pageName) pageFound = page;
    });

    return pageFound;
}

function Init()
{
    ReadSession().then(loggedIn => {
        if (loggedIn) ChangePage("MainPage");
        else ChangePage('LoginPage');
    })
    
    AddListeners();
}

/**Adds eventListeners for various html elements in index.html */
function AddListeners()
{
    //Search
    const searchInputElement = document.getElementById("searchInput");
    searchInputElement.addEventListener("keydown", function(event) {
        if (event.key == "Enter") SearchUser();
    });

    //Search Game
    const gameSearchInputElement = document.getElementById("gameSearchInput");
    gameSearchInputElement.addEventListener("keydown", function(event) {
        if (event.key == "Enter") GameSearch();
    });

    //Search Cards
    const cardSearchInputElement = document.getElementById("cardSearchInput");
    cardSearchInputElement.addEventListener("keydown", function(event) {
        if (event.key == "Enter") CardSearch();
    });
    
    const chatbotInputElement = document.getElementById("chatbotInput");
    chatbotInputElement.addEventListener("keydown", function(event) {
        if (event.key == "Enter") Chatbot();
    });
}

/**Gets registration data and passes that to RegisterValidation */
function Register()
{
    const email = document.getElementById("email").value;
    const username = document.getElementById("username").value;
    const fullName = document.getElementById("fullName").value;
    const dob = document.getElementById("dob").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const profilePic = document.getElementById("profilePic");
    const gender = document.getElementById("gender").value;
    
    RegisterValidation(email, username, fullName, dob, password, confirmPassword, profilePic, gender).then(isRegistered => {
        if (isRegistered) ChangePage("LoginPage");
    });
}

/**Gets login data and passes that to LoginValidation */
function Login()
{
    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;

    LoginValidation(username, password).then(isValidated => {
        if (isValidated) ChangePage("MainPage");
    });
}

/**Gets post data and passes that to EnterPost */
function CreatePost()
{
    const title = document.getElementById("createPostTitle").value;
    const body = document.getElementById("createPostBody").value;
    const img = document.getElementById("createPostImg");
    const desc = document.getElementById("createPostDesc").value;

    EnterPost(title, body, img, desc);
}

/** Gets user input for chatbot and calls Chatbotter */
function Chatbot()
{
    const userPrompt = document.getElementById("chatbotInput").value;
    Chatbotter(userPrompt, "chatboutOutput");
}

/** Gets user input for searching and calls Searcher.DisplaySearchResults */
function SearchUser()
{
    const searchInputElement = document.getElementById("searchInput");
    new Searcher(searchInputElement.value).DisplaySearchResults();
}


/** Gets user input for game search and calls SearchGame */
function GameSearch()
{
    const userInput = document.getElementById("gameSearchInput").value;
    SearchGame(userInput, "GameSearchResults");
}

/** Gets user input for card search and calls SearchCard */
function CardSearch()
{
    const userInput = document.getElementById("cardSearchInput").value;
    SearchCard(userInput, "CardSearchResults");
}

/** Displays the right sidebar profile for each page using pageId */
function DisplayRightProfile(pageId)
{
    ReadSession().then(loggedInUsername => {
        GetDocument("users", loggedInUsername, "username").then(users => {
            const user = users.users[0];
            document.getElementById(pageId).innerHTML = `
            <div onclick="ChangePage('ProfilePage')">
                <img src="uploads/${user.pfp}" class="Icon">
                <p class="Subtitle">${loggedInUsername}</p>
            </div>
            <button class="hlink" id="logout${pageId}" onclick="ConfirmLogout('${pageId}')">Log Out</button>`;
        });
    });
}

/**Switches between light and dark mode */
function ToggleMode()
{
    //Array of names of dark mode variables
    let variableNames = ["primary", "secondary", "accent", "neutral", "background", "surface", "text", "mutedText", "success", "warning", "error"];
    let variableValues = [];

    //Copy of current variable values
    let root = document.querySelector(":root");
    let style = getComputedStyle(root);

    for(let i = 0; i < variableNames.length; i++) variableValues.push(style.getPropertyValue(`--${variableNames[i]}`));
    //Alt becomes current colour scheme
    for(let i = 0; i < variableNames.length; i++)
    {
        let altValue = style.getPropertyValue(`--alt-${variableNames[i]}`);
        root.style.setProperty(`--${variableNames[i]}`, altValue);
        root.style.setProperty(`--alt-${variableNames[i]}`, variableValues[i]);
    }
}

/** Goes to user other than loggedInUser's profile and displays 10 posts */
function GoToProfile(username)
{
    pages.forEach(page => {
        page.element.style.display = "none";
    });

    profilePage.element.style.display = "block";
    document.getElementById("ProfilePostsContainer").innerHTML = "";
    
    DisplayProfile(username);
    DisplayPosts(10, username, "ProfilePostsContainer", false, "Profile");
    DisplayRightProfile("profileRightProfile");
}

/** Changes feed and updates selected box to reflect that */
function ChangeFeed(feedType)
{
    const boxes = ["ForYouBox", "FollowingBox", "FollowersBox"]
    document.getElementById("PostsArea").innerHTML = "";
    switch(feedType)
    {
        case "For You":
            DisplayFeedChange(boxes, 0);
            DisplayPosts(10);
            break;
        case "Following":
            DisplayFeedChange(boxes, 1);
            DisplayPosts(10, "", "PostsArea", false, "Following");
            break;
        case "Followers":
            DisplayFeedChange(boxes, 2);
            DisplayPosts(10, "", "PostsArea", false, "Followers");
            break;
        default:
            console.log("Whatdatmean");
    }
}

/** Displays change in feed by changing CSS from normal to hover effect (increased letter spacing and lighter bg) */
function DisplayFeedChange(ids, index)
{
    ids.forEach(id => {
        const box = document.getElementById(id);
        box.style.letterSpacing = "0px";
        box.style.backgroundColor = "rgba(255, 255, 255, 0)";
    });
    const box = document.getElementById(ids[index]);
    box.style.letterSpacing = "1px";
    box.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
}

/** Changes tab based on user input and displays correct container */
function ChangeTab(tabName)
{
    const gameBox = document.getElementById("GameSearchContainer");
    const cardBox = document.getElementById("CardSearchContainer");
    const chatBox = document.getElementById("ChatbotContainer");
    switch(tabName)
    {
        case "SearchGame":  
            gameBox.style.display = "block";
            cardBox.style.display = "none";
            chatBox.style.display = "none";
            break;
        case "SearchCard":
            gameBox.style.display = "none";
            cardBox.style.display = "block";
            chatBox.style.display = "none";
            break;
        case "Chatbot":
            gameBox.style.display = "none";
            cardBox.style.display = "none";
            chatBox.style.display = "block";
            break;
        default:
            console.log("Whatdatmean");
    }
}

/** Redirects user by opening new tab */
function Redirect(url)
{
    window.open(url);
}

function ConfirmLogout(pageID)
{
    const logoutBtn = document.getElementById(`logout${pageID}`);
    logoutBtn.innerHTML = "Confirm Logout";
    logoutBtn.onclick = () => { ChangePage('LoginPage', true);};
}