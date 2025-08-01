// const express=require('express');
// const mongoose=require('mongoose');
// const cors=require('cors');
// const app= express();
// const PORT=3000;

// app.use(cors());
// app.use(express.json());


// const MONGO_URI='mongodb://localhost:27017/bmi'


// const connectDb=async()=>{
//     try{
//         await mongoose.connect(MONGO_URI);
//         console.log("connected to mongoDB");
//     }
//     catch(err){
//         console.error("Error connecting to mongoDB",err);
//         process.exit(1);
//     }
// }

// const BmiSchema=new mongoose.Schema({
//     weight:{
//         type:Number,
//         required:true
//     },
//     height:{
//         type:Number,
//         required:true
//     },
//     bmi:{
//         type:String,
//         required:true
//     },
//     message:{
//         type:String,
//         required:true
//     }
// });

// app.get('/bmi', async (req, res) => {
//   try {
//     const Bmi = await Bmi.find();
//     res.json(Bmi);
//   } catch (error) {
//     res.status(500).json({ message: "Failed to fetch records" });
//   }
// });
// const BMI=mongoose.model('BMI',BmiSchema);
// app.post('/bmi',async(req,res)=>{
//     try{
//     const{weight,height}=req.body;
//     const Bmi=new BMI({weight,height});
//     await Bmi.save();
//     res.status(201).json(Bmi);
//     }
//     catch(error){
//     console.error('error saving expense:',error);
//     res.status(500).json({error:"internal server error"});
//     }
// });

// connectDb().then(()=>{
//     app.listen(PORT,()=>{
//         console.log("connected to mongoDB");
//     });
// });

// app.listen(PORT, ()=>{
//     console.log(`server is running at https://localhost:${PORT}`);
// });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3000;


app.use(cors());
app.use(express.json());

const MONGO_URI="mongodb+srv://kvani0706:kalai@2005@bmicalculator.iugd8ad.mongodb.net/?retryWrites=true&w=majority&appName=BMICalculator"

mongoose.connect('mongodb://localhost:27017/Bmicalculator', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));


const bmiSchema = new mongoose.Schema({
  weight: Number,
  height: Number,
  bmi: String,
  message: String,
  status:String,  
  date: {
    type: Date,
    default: Date.now
  }
});

const BMI = mongoose.model('BMI', bmiSchema);


app.post('/bmi', async (req, res) => {
  try {
    const { weight, height } = req.body;

    if (!weight || !height) {
      return res.status(400).json({ error: 'Weight and Height are required' });
    }

    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);

    let message = '';
    let status = '';

    if (bmi < 18.5) {
      message = 'You are underweight';
      status = 'Underweight';
    } else if (bmi >= 18.5 && bmi < 24.9) {
      message = 'You have a normal weight';
      status = 'Normal weight';
    } else if (bmi >= 25 && bmi < 29.9) {
      message = 'You are overweight';
      status = 'Overweight';
    } else {
      message = 'You are obese';
      status = 'Obese';
    }

    const newEntry = new BMI({ weight, height, bmi, message, status });
    await newEntry.save();

    res.status(201).json(newEntry);
  } catch (err) {
    console.error('Error saving BMI:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



app.get('/bmi', async (req, res) => {
  try {
    const records = await BMI.find().sort({ date: -1 });
    res.json(records);
  } catch (error) {
    console.error("Error fetching records:", error);
    res.status(500).json({ message: "Failed to fetch BMI records" });
  }
});

app.delete('/bmi/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEntry = await BMI.findByIdAndDelete(id);

    if (!deletedEntry) {
      return res.status(404).json({ error: 'BMI entry not found' });
    }

    res.status(200).json({ message: 'BMI entry deleted successfully' });
  } catch (err) {
    console.error('Error deleting BMI entry:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
