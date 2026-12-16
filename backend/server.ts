import "dotenv/config";

//to handle post put patch etc req
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
//conncection to our db
import connectDB from "./config/db";
import loginauth from "./routes/loginauth";
import registerauth from "./routes/registerauth"
import productRoutes from "./routes/prodroute";
import cartroutes from "./routes/cartroutes";
import orderroutes from "./routes/orderroutes";
import paymentroute from "./routes/paymentroute";
import addproduct from "./routes/addproduct"

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

let shuttingDown=false;
//for docker healthcheck
app.get("/health",(req,res)=>{
    res.status(200).json({status:"healthy"});
});
//kubernetes liveness probe
app.get("/health/live",(req,res)=>{
    res.status(200).json({status:"alive"});
});

//kubernetes readiness probe, databasse connection status 
app.get("/healthy/ready",(req,res)=>{
    if(mongoose.connection.readyState === 1 && !shuttingDown) {
        res.status(200).json({status:"ready"});
    }else{
        res.status(503).json({status:"not ready"});
    }
});

// routes
app.use("/auth", loginauth);
app.use("/auth", registerauth);

app.use("/products", productRoutes);
app.use("/products", addproduct);

app.use("/cart", cartroutes);
app.use("/orders", orderroutes);
app.use("/payment", paymentroute);

app.get("/", (req, res) => {
    res.send("Backend Running");
});

const PORT = Number(process.env.PORT || 5000);

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on ${PORT}`);
});

function shutdown(signal: string) {
    if (shuttingDown) return;

    shuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const timeout = setTimeout(() => {
        console.error("Forced shutdown");
        process.exit(1);
    }, 20000);

    server.close(async (error) => {
        try {
            await mongoose.disconnect();

            clearTimeout(timeout);

            console.log("MongoDB disconnected");
            console.log("Server stopped");

            process.exit(error ? 1 : 0);
        } catch (error) {
            console.error("Shutdown failed", error);
            process.exit(1);
        }
    });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));