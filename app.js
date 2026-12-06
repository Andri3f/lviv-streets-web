const express = require('express')
const Datastore = require('nedb')
const path = require('path')

const app = express()
const port = process.env.PORT || 3000

// база даних з лабораторної роботи 9.2
const streets = new Datastore({ filename: path.join(__dirname, 'db', 'streets.db'), autoload: true })
const houses = new Datastore({ filename: path.join(__dirname, 'db', 'houses.db'), autoload: true })

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.use(express.static(path.join(__dirname, 'public')))

// сторінка вулиць
app.get('/', (request, response, next) => {
    streets.find({}).sort({ name: 1 }).exec((err, list) => {
        if (err) return next(err)
        houses.find({}, (err, all) => {
            if (err) return next(err)
            list.forEach(s => s.count = all.filter(h => h.streetId === s._id).length)
            response.render('streets', { title: 'Вулиці Львова', streets: list })
        })
    })
})

// сторінка будинків на вибраній вулиці
app.get('/street/:id', (request, response, next) => {
    streets.findOne({ _id: request.params.id }, (err, street) => {
        if (err) return next(err)
        if (!street) return response.status(404).send('Вулицю не знайдено')
        houses.find({ streetId: street._id }, (err, list) => {
            if (err) return next(err)
            list.sort((a, b) => parseInt(a.number) - parseInt(b.number))
            response.render('houses', { title: street.name, street: street, houses: list })
        })
    })
})

app.listen(port, () => {
    console.log(`Сервер почав прослуховувати порт ${port}...`)
})
