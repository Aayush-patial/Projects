import app from "./app.js";
import {db} from "./config/db.js";

//connected to db :
db();

//localhost:

app.listen(process.env.PORT,()=>{
    console.log(`Server is listening to port ${process.env.PORT} `);
});
