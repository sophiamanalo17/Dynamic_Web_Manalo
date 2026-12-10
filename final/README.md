# Midterm Project

<!-- Write a one or two sentence description of your project here -->

Built on my Week06 homework (todo-list V2).

## Story

As someone who has bought a lot of books but hasn't read them yet, I want to track my reading progress (as a %), so that I feel more motivated to finish all my books.

## User Segment and Goal

**Who it's for:** people who want to keep track of their reading progress, whether they're big readers or people looking for motivation to read more.

**Goal:** let people track their reading progress on current books and keep a history of the books they've finished.

## Link to Presentation
https://www.figma.com/deck/oMFJ4qTcEY4lc6aklnjmDW

## Features

- Add, edit, and delete todos
- Mark todos as done with a checkbox
- Filter todos (all / active / done)
<!-- add your new features here -->

## Tech Used

- React 19 + Vite
- Tailwind CSS
- Axios
- json-server (fake REST API that saves to `db.json`)

## How to Run
icons from https://griddyicons.com/
You need **two terminal tabs**:

1. Install packages (only the first time):
   ```
   npm install
   npm install griddy-icons
   ```
2. Tab 1 — start the server:
   ```
   npm run server
   ```
3. Tab 2 — start the app:
   ```
   npm run dev
   ```
4. Open the link!!


## Developer Checklist

### Before (my plan)

Moving the books out of `App` and into Redux, the same way we did the todo list in Week 14.

- [ ] **Set up Redux**
  - [ ] Make a store (`store.js`)
  - [ ] Make a books slice (`features/booksSlice.js`)
- [ ] **Load books**
  - [ ] Requests
    - [ ] A `fetchBooks` thunk that sends a `GET` request
  - [ ] State
    - [ ] `items` in the slice instead of `useState` in `App`
  - [ ] Display
    - [ ] `App` uses `useSelector` to get the books
- [ ] **Add a book**
  - [ ] Requests
    - [ ] An `addBook` thunk that sends a `POST` request
  - [ ] State
    - [ ] Push the new book into `items` when the request works
  - [ ] Display
    - [ ] `BookCreate` dispatches `addBook` instead of calling `onCreate`
- [ ] **Edit a book**
  - [ ] Requests
    - [ ] An `editBook` thunk that sends a `PUT` request
  - [ ] State
    - [ ] Swap the old book for the one the server sends back
- [ ] **Finish a book**
  - [ ] Requests
    - [ ] A `toggleFinished` thunk that flips `done`
  - [ ] Display
    - [ ] The checkbox dispatches `toggleFinished`
- [ ] **Delete a book**
  - [ ] Requests
    - [ ] A `removeBook` thunk that sends a `DELETE` request
  - [ ] State
    - [ ] Filter the book out of `items`
- [ ] **Swap `useState` for `useSelector` + `useDispatch`**

### After (what I actually had to do)

- [x] Everything above, plus:
- [x] Install `@reduxjs/toolkit` and `react-redux` (I forgot this was its own step)
- [x] Wrap `<App />` in `<Provider store={store}>` in `main.jsx`, or nothing can reach the store
- [x] Write `extraReducers` for **pending / fulfilled / rejected** on every thunk, not just the happy one
- [x] Track the request, not just the data: `isLoading`, `isSaving`, `error`, and `savingIds` so only the checkbox I clicked gets disabled
- [x] Use `getState` inside `editBook` so the form only sends what changed, but the server still gets the whole book (PUT replaces)
- [x] Use `.unwrap()` in `BookCreate` and `BookItem` so my forms still show their error messages when a save fails
- [x] Use `createSelector` for the reading and finished lists so they don't re-render for nothing
- [x] Take the props out of `BookList` and `FinishedList`; they read the store themselves now
- [x] Keep the filter and the create modal as local state in `App`, since nobody else needs them
- [x] Fix the checkbox crash: `const current_page` had slipped onto the end of a comment, so it was never defined
- [x] Tell Vite to ignore `db.json` so the page stops reloading every time json-server saves (this is why Redux DevTools only showed the first few actions)

### The Gap

- My plan was really just the "happy path": make a thunk, dispatch it, done. What I forgot was everything around it. Every thunk has three outcomes, not one, so I had to decide what the app does while it's loading and when it fails, not just when it works.
- I also forgot the setup steps that aren't "features" at all, like installing the packages, the `Provider`, and the Vite setting. None of them show up on screen, but nothing works without them.
- Moving to Redux didn't mean moving *everything* to Redux. I first thought every `useState` would go into the store, but things like what you're typing in a form or whether the modal is open only matter to one component, so they stayed local.
- Moving the code is also how I found a bug I didn't know I had. The checkbox had been broken since the midterm because a line ended up inside a comment.

## Notes / Reflection

Honestly I had so many things I forgot to do, even though I spent a decent amount of time thinking about how I wanted to approach this project. One of the primary things I had to learn was that Redux isn't just a different place to put `useState`. It changes who is responsible for what. Before, `App` held the books, talked to the server, and passed functions down as props (which already confused me in the midterm because the same function had a different name in every component). Now the components just ask for something to happen, the thunk talks to the server, and the slice updates the store.

If I had more time, I would convert the project to TypeScript so typos in things like `current_page` vs `currentPage` get caught before they break anything. I would also still like to add sorting for finished books (A–Z or by date finished) and pull book covers from a public API so the add form could auto-fill.
