import { User } from "./data.js";
import { GetDocument } from "./storagehandler.js";
import { StartSession, ReadSession } from "./sessionhandler.js";
import { CreatePost } from "./posthandler.js";

class Field
{
    /**
     * Creates an input Field object 
     * @param {string} name 
     * @param {any} value 
     * @param {Object} conditions 
     * @param {string} id 
     */
    constructor(name, value, conditions, id)
    {
        this.id = id;
        this.name = name;
        this.value = value;
        this.conditions = conditions;
        this.errorId = "error" + id;
        this.errorMsg = "";
    }

    /**
     * Validates a certain field based on this.conditions and the value being this.value.
     * It first checks if the field is null 
     * @returns false if field is empty or if any condition isn't fulfilled
     *          true if all conditions are fulfilled
     */
    Validate()
    {
        if (this.value === "") { this.errorMsg = `Fill ${this.name} field`; return false; }
        for (let errorMsg in this.conditions)
        {
            if (this.conditions[errorMsg]) continue;
                
            if (this.errorMsg.length == 0) this.errorMsg += errorMsg;
            else this.errorMsg += "<br>" + errorMsg;
        }
           
        if (this.errorMsg.length == 0) return true;
        return false;
    }
}

function CheckSpecialChars(inputString)
{
    let specialChars = /[`!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~ ]/;
    return specialChars.test(inputString); //Regex (regular expressions) function string.test to check if special character in string
}

/**
 * Validates registration details
 * @param {string} email 
 * @param {string} username 
 * @param {string} fullName 
 * @param {string} dob 
 * @param {string} password 
 * @param {string} confirmPassword 
 * @param {string} profilePic 
 * @param {string} gender 
 * @returns true if validated, false if invalidated
 */
async function RegisterValidation(email, username, fullName, dob, password, confirmPassword, profilePic, gender)
{
    try{
        return await GetDocument("users", username, "username").then(output => {
            let user;
            if (output.error) user = false;
            else user = output.users[0]; 
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            const emailField = new Field("Email", email, {  "Email must be of the form (abc@xyz.com)": emailRegex.test(email),
                                                            "Email cannot be longer than 64 characters in total": email.length < 64}, "email");

            const usernameField = new Field("Username", username, { "Username cannot include special characters": !/[`!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~ ]/.test(username), 
                                                                    "Username cannot be longer than 16 characters": username.length < 17,
                                                                    "Username must at least be 5 characters": username.length > 4,
                                                                    "Username exists": !user}, "username");
            
            const fullnameField = new Field("Full Name", fullName, { "Full Name cannot include special characters": !/[`!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?~]/.test(fullName), 
                                                                    "Full Name cannot be longer than 64 characters": fullName.length < 64,
                                                                    "Full Name must at least be 1 character": fullName.length > 0}, "fullName");

            let dateOfBirth = Date.parse(dob);
            const CURDATE = new Date;
            const dobField = new Field("dob", dob, {"You must be at least 5 years old": (CURDATE - dateOfBirth) / (1000 * 60 * 60 * 24 * 365) >= 5,
                                                    "You cannot be more than 161 years old": (CURDATE - dateOfBirth) / (1000 * 60 * 60 * 24 * 365) <= 200}, "dob");
            
            const passwordField = new Field("Password", password, { "Password must be at least 8 characters": password.length >= 8,
                                                                    "Password must contain at least one special character": CheckSpecialChars(password),
                                                                    "Password must contain at least one capital letter": /[A-Z]/.test(password),
                                                                    "Password must contain at least one small letter": /[a-z]/.test(password),
                                                                    "Password must contain at least one number": /[0-9]/.test(password),
                                                                    "Password cannot be more than 16 characters": password.length < 17,}, "password");
            
            const confirmPasswordField = new Field("Confirm Password", confirmPassword, { "Confirm password should have the same value as password": confirmPassword == password}, "confirmPassword");

            const profilePicField = new Field("Profile Picture", profilePic, {}, "profilePic");
            if (profilePic.files.length != 0)
            {
                const pfpSize = profilePic.files[0].size; //Bytes
                const maxFileSize = 1024*1024*10; //10MB
                profilePicField.conditions = {"Image must be lesser than 10MB": pfpSize <= maxFileSize};
            }
            else profilePicField.value = "";

            const genderField = new Field("Gender", gender, {}, "gender");

            let fields = [emailField, usernameField, fullnameField, passwordField, confirmPasswordField, dobField, profilePicField, genderField];
            if (!ValidateForm(fields, "Registration Successful!")) return false;

            const newUser = new User(email, username, fullName, dob, password, profilePic, gender);
            newUser.AddToStorage(profilePic).then(output => {
                return output;
            });       
        });
    }
    catch(err) {console.log("RegistrationValidator", err);}
}  

/**
 * Takes user input for login and validates it by calling ValidateForm()
 * @param {string} username 
 * @param {string} password 
 * @returns true if validated, false if invalidated
 */
async function LoginValidation(username, password)
{
    try{
        return await GetDocument("users", username, "username").then(output => {
            let user;
            if (output.error) user = false;
            else user = output.users[0]; 
            const usernameField = new Field("username", username, {"Username doesn't exist. Do you want to register?" : user == true || user.username !== undefined}, "loginUsername");
            const passwordField = new Field("password", password, {}, "loginPassword");
            if (password !== null && user.username !== undefined) passwordField.conditions = {"Password doesn't match existing user" : user.password == password};
            
            const fields = [usernameField, passwordField];
            if (!ValidateForm(fields, "Login Successful!")) return false;

            return StartSession(username).then(x => {return true;});
        })
    }
    catch(err) {console.log("ERROR", err);}
}

/**
 * Calls Field.Validate() for each field in fields and calls DisplayErrors()
 * @param {Array[Field]} fields 
 * @param {string} successMsg 
 * @returns 
 */
function ValidateForm(fields, successMsg)
{
    let validationPassed = true;
    fields.forEach(field => {   
        if (!field.Validate()) validationPassed = false;
    });

    DisplayErrors(fields, successMsg);
    return validationPassed;
}

/**
 * Displays error message for each field with any error message and turns border red
 * @param {Array[Field]} fields 
 * @param {string} successMsg 
 */
function DisplayErrors(fields, successMsg)
{
    let success = true;
    fields.forEach(field => {
        const errorElement = document.getElementById(field.errorId);
        if (field.errorMsg == "") //No error = success
        {
            errorElement.classList.remove("Error");
            errorElement.classList.add("Hidden");
            document.getElementById(field.id).style.border = "none";
        }
        else //Error
        {
            success = false;
            errorElement.classList.remove("Hidden");
            errorElement.classList.add("Error");
            errorElement.innerHTML = field.errorMsg;
            document.getElementById(field.id).style.border = "2px solid #e45858";
        }   
    });
    
    const lastField = fields[fields.length - 1];

    if (success) DisplaySuccess(lastField, successMsg);
    else document.getElementById(lastField.errorId).classList.remove("Success");
}

/**
 * Displays a success message under the lastField
 * @param {Field} lastField 
 * @param {string} successMsg 
 */
function DisplaySuccess(lastField, successMsg)
{
    const lastElement = document.getElementById(lastField.errorId)
    lastElement.classList.remove("Hidden");
    lastElement.classList.remove("Error");
    lastElement.classList.add("Success");
    lastElement.innerHTML = successMsg;
}

/**
 * Validates post details and calls CreatePost in posthandler.js
 * @param {string} title 
 * @param {string} body 
 * @param {File} img 
 * @param {string} desc 
 * @returns 
 */
async function EnterPost(title, body, img, desc)
{
    const titleField = new Field("title", title, {  "Title must be at least 8 characters": title.length > 7,
                                                    "Title cannot be greater than 64 characters": title.length < 65}
                                                , "createPostTitle");
    
    const bodyField = new Field("body", body, { "Body must be at least 16 characters": body.length > 15,
                                                "Body cannot be greater than 1024 characters": body.length < 1025}
                                                , "createPostBody");

    const imgField = new Field("image", img, {} , "createPostImg");
    
    const descField = new Field("desc", desc, {"Description cannot be greater than 64 characters": desc.length < 64}
                                                , "createPostDesc");

    if (img.files.length != 0)
    {
        const imgSize = img.files[0].size; //Bytes
        const maxFileSize = 1024*1024*10; //10MB
        imgField.conditions = {"Image must be lesser than 10MB": imgSize <= maxFileSize};
    }

    const fields = [titleField, bodyField, imgField, descField];
    if (!ValidateForm(fields, "Post Created!")) return false;

    return await ReadSession().then(loggedInUsername => {
        return CreatePost(loggedInUsername, title, body, desc, new Date, img);
    });
}

export { RegisterValidation, LoginValidation, EnterPost };