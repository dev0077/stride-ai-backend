import * as mongoose from 'mongoose';
import {constantsModel}  from "../../modules/constants/repository/ConstantsModel";
import { Constants } from '../../Constants';

export default class ConstantsSeeder {
   public static seed() {
        mongoose.connect(process.env.MONGO_URL)
        .then()
        .catch(error => console.log(error));

        const questions = [
            'If you could have lived during any time period, when would it have been?',
            'If you could spend 24 hours with anyone (living or dead), who would it be? And what would you do?',
            'What would it be if you could go back in time and witness any historical event?',
            'What’s your best EPIC win?',
            'What are your top 3 favorite things to eat?',
            'What are your top 3 favorite things to drink?',
            'What are your top 3 songs?',
            'What are your top 3 artists?',
            'What are your top 3 movies?',
            'What are your top 3 TV shows?',
            'What are your top 3 celebrities?',
            'What have you learned today/yesterday?',
            'What is your favorite color/app/subject?',
            'Who is your hero?',
            'What’s your least favorite music genre?',
            'What are the 3 things you enjoy the most?',
            'What is the one thing people take way too seriously?',
            'What is the biggest inspiration in your life?',
            'What’s your hidden talent?',
            'If a genie granted you a wish, it would be?',
            'If you were a superhero, what would your name be?',
            'If you could have a conversation today with one person from history, who would it be?',
            'Where would you be if you would be anywhere in the world right now?',
            'What is a new skill you’d like to learn?',
            'How old is old?',
            'What’s the first song to come to your head right now?',
            'If you have $1000, what would you spend it on?',
            'What are the things you can’t live without?',
            'What are the things you do that make you feel proud of yourself?',
            'Who is the funniest person you know?',
            'What are the three things that cheer you up?',
            'What’s your favorite day of the week?',
            'What are the things that you do that are unique and original?',
            'What are the things that make you laugh?',
            'What’s your favorite way to spend a weekend?',
            'What are the things you’d like to try?',
            'What is the one thing you are most excited about?',
        ];

        const emotions = ["Happiness",
            "Sadness",
            "Anger",
            "Fear",
            "Anxiety",
            "Excitement",
            "Embarrassment",
            "Loneliness",
            "Jealousy",
            "Confidence",
            "Guilt",
            "Curiosity",];

        const day_feeling = [
            "Terrible",
            "Bad",
            "Neutral",
            "Good",
            "Great",
        ];

        const insertDoc = [{type: Constants.QUESTIONS, data: questions}, {type: Constants.EMOTIONS, data: emotions}, {type: Constants.DAY_FEELING, data: day_feeling}]

        const seedDB = async() => {
            await constantsModel.deleteMany({});
            await constantsModel.insertMany(insertDoc);
        };

        seedDB();
   }
}