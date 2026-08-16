const express = require('express')
const { graphqlHTTP } = require('express-graphql')
const {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString,
    GraphQLList,
    GraphQLInt, 
    GraphQLNonNull
} = require('graphql')

const cors = require('cors');

const app = express();
app.use(cors());

const authors = [
    { id: 1, name: 'J.K. Rowling' },
    { id: 2, name: 'J.R.R. Tolkien' },
    { id: 3, name: 'Brent Weeks' }
]

const books = [
    { id: 1, name: 'Harry Potter and the Philosopher\'s Stone', authorId: 1 },
    { id: 2, name: 'The Hobbit', authorId: 2 },
    { id: 3, name: 'The Way of Kings', authorId: 3 },
    { id: 4, name: 'The Stormlight Archive', authorId: 3 },
    { id: 5, name: 'Harry Potter and the Chamber of Secrets', authorId: 1 },
    { id: 6, name: 'The Lord of the Rings', authorId: 2 },
    { id: 7, name: 'The Black Prism', authorId: 3 },
    { id: 8, name: 'The Blinding Knife', authorId: 3 }

]

const BookType = new GraphQLObjectType({
    name: 'Book',
    description: 'A book in the database',
    fields: () => ({
        id: { type: GraphQLNonNull(GraphQLInt) },
        name: {type: GraphQLNonNull(GraphQLString) },
        authorId: { type: new GraphQLNonNull(GraphQLInt) },
        author: {
            type: AuthorType,
            resolve: (book) => {
                return authors.find(author => author.id === book.authorId)
            }
        }
    })
})

const AuthorType = new GraphQLObjectType({
    name: 'Author',
    description: 'An author in the database',
    fields: () => ({
        id: { type: GraphQLNonNull(GraphQLInt) },
        name: {type: GraphQLNonNull(GraphQLString) },
        books: {
            type: new GraphQLList(BookType),
            resolve: (author) => {
                return books.filter(book => book.authorId === author.id)
            }
        }
    })
})

                   
const RootQueryType = new GraphQLObjectType({
    name: 'Query',
    description: 'Root Query',
    fields: () => ({
        book:{
            type: BookType,
            description: 'A Single Book',
            args: {
                id: { type: GraphQLInt }
            },
            resolve: (parent, args) => books.find(book => book.id === args.id)
        },                                                                                                
        books:{
            type: new GraphQLList(BookType),
            description: 'List of All Books',
            resolve: () => books
        },
        author:{
            type: AuthorType,
            description: 'A Single Author',
            args: {
                id: { type: GraphQLInt }
            },
            resolve: (parent, args) => authors.find(author => author.id === args.id)
        },
        authors:{
            type: new GraphQLList(AuthorType),
            description: 'List of All Authors',
            resolve: () => authors
        }
    })
})

//Basic Hello World GraphQL Schema
// const schema = new GraphQLSchema({
//     query: new GraphQLObjectType({
//         name: 'HelloWorld',
//         fields: () => ({
//             message: {
//                 type: GraphQLString,
//                 resolve: () => 'Hello World!'
//             }
//         })
//     })
// })

const RootMutationType = new GraphQLObjectType({
    name: 'Mutation',
    description: 'Root Mutation',
    fields: () => ({
        addBook: {
            type: BookType,
            description: 'Add a book',
            args:{
                name: { type: GraphQLNonNull(GraphQLString) },
                authorId: { type: GraphQLNonNull(GraphQLInt) }
            },
            resolve: (parent, args) => {
                const book = { id: books.length + 1, name: args.name, authorId: args.authorId }
                books.push(book)
                return book
            }
        },
        addAuthor: {
            type: AuthorType,
            description: 'Add an author',
            args:{
                name: { type: GraphQLNonNull(GraphQLString) }
            },
            resolve: (parent, args) => {
                const author = { id: authors.length + 1, name: args.name }
                authors.push(author)
                return author
            }
        }
    })
})

const schema = new GraphQLSchema({
    query: RootQueryType,
    mutation: RootMutationType
})

app.use('/graphql', graphqlHTTP({
    schema: schema,
    graphiql: true
}))
app.listen(5000, () => { console.log('server running!') })


//After running server using npm run startDev. hit the localhost:5000/graphql to get the graphiql interface. 
// You can run the following queries and mutations to test the GraphQL API.

// #GraphiQL Query Example for Books and their Authors
// query {
//   books{
//     id
//     name
//     authorId
//     author{
//       id
//       name  
//    }
//   }
// }                                                                                      


// #GraphiQL Query to add a new book to the database
// mutation{
//   addBook(name:"My Book", authorId:1){
//     id
//     name
//   }
// }

