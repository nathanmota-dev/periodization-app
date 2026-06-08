# Application Overview

This project is a mobile-first workout logbook designed to help users track strength training sessions quickly and consistently.

The main goal of the app is to make it easy for users to open a workout at the gym, view their previous performance, register the current sets with minimal friction, and track progression over time.

The app focuses on hypertrophy and strength training, especially for users who follow progressive overload and use different set classifications such as warm-up sets, feeder sets, top sets, back-off sets, drop sets, rest-pause sets, and failure sets.

## Product Purpose

The application should solve three core problems:

1. Allow users to register weights, repetitions, and set types quickly during a workout.
2. Clearly show progression for each exercise over time.
3. Support realistic bodybuilding-style training logs, where not every set has the same purpose.

The main value of the product is to provide a simple, fast, and mobile-friendly logbook for users who care about progression, training history, and advanced set tracking.

## Target Users

The initial target audience includes people who train for hypertrophy, strength, or general gym progression.

The app is especially useful for users who:

* Track weights and repetitions regularly.
* Use progressive overload.
* Train with methods such as top sets, back-off sets, feeder sets, drop sets, rest-pause sets, and sets to failure.
* Want to compare their current workout with previous sessions.
* Prefer a fast and practical mobile experience inside the gym.

The first version is intended for personal use, but the project should be structured as a SaaS-style portfolio project.

## Main App Modules

### Authentication

Users must be able to create an account, log in, log out, and access only their own workouts, sessions, and history.

The app should support protected routes and role-based permissions, with at least two roles:

* `user`
* `admin`

### Exercise Library

The app should include a reusable exercise library so users do not need to manually create every exercise.

Users should be able to search and filter exercises by name, muscle group, equipment, or movement pattern.

Global exercises are available to all users. Custom exercises, if enabled, belong only to the user who created them.

Admins should be able to create, edit, and manage global exercises.

### Workout Templates

Users should be able to create reusable workout templates, such as Lower A, Lower B, Push, Pull, Upper, or custom routines.

A workout template can contain multiple exercises in a specific order. Each exercise can have planned sets, target repetition ranges, rest time, and notes.

Users should be able to create, edit, delete, duplicate, and reorder workout templates.

### Workout Execution

This is the core experience of the app.

Users should be able to start a workout from a template, register sets, edit weights and repetitions, choose the set type, mark sets as completed, and finish or cancel the session.

The workout execution screen must be fast, simple, and optimized for mobile use.

For each exercise, the app should show the user's last performance so they can easily compare the current workout with the previous one.

Supported set types include:

* `warm_up`
* `feeder`
* `top_set`
* `back_off`
* `normal`
* `drop_set`
* `rest_pause`
* `failure`
* `partial`

Warm-up and feeder sets usually should not count as main training volume. Valid working sets usually include normal, top set, back-off, drop set, rest-pause, and failure sets.

### Workout History

Users should be able to view previous workout sessions, filter them by period, open a completed session, and review exercises, sets, weights, repetitions, notes, and duration.

The history module should help users understand what they did in previous sessions and make it easier to repeat or improve their performance.

### Exercise History and Progression

Each exercise should have a history page showing how the user has progressed over time.

The app should display useful information such as:

* Last weight and repetitions.
* Best top set.
* Highest weight used.
* Best volume.
* Previous sessions containing that exercise.
* Simple progression charts.

The first version should focus on simple and useful progression data instead of complex analytics.

### Dashboard

The dashboard should give users a quick overview of their training status.

It can include:

* Next suggested workout.
* Last completed workout.
* Recent PR.
* Number of workouts completed this week.
* A clear call-to-action to start a workout.

The dashboard can be simple in the MVP.

### Statistics

The statistics area can show general training evolution over time.

Possible metrics include:

* Workouts per week.
* Weekly volume.
* Most trained exercises.
* Recent PRs.
* Volume by muscle group.
* Load progression by exercise.

Advanced statistics can be added after the MVP.

### Admin Area

The admin area exists mainly to support the SaaS-style structure of the project and make it stronger as a portfolio application.

Admins should be able to manage global exercises and, in future versions, view basic user and usage information.

## Mobile-First UX Requirements

The app must be comfortable to use on a phone during a workout.

The most important screen is the active workout screen. It should prioritize speed, clarity, and few interactions.

Important UX ideas:

* Large inputs for weight and repetitions.
* Quick button to add a new set.
* Option to repeat the previous set.
* Easy set type selection.
* Clear display of the last performance.
* Quick completion checkbox.
* Rest timer after completing a set.
* Simple visual badges for set types.
* Dark mode support.
* Mobile bottom navigation.

The app should avoid complex forms during workout execution.

## Suggested Navigation

The authenticated app can use a mobile bottom navigation with sections such as:

* Home
* Workouts
* Start
* History
* Profile

Another possible structure:

* Home
* Workouts
* Exercises
* History
* Stats

The main action should always make it easy to start or resume a workout.

## MVP Scope

The first version should focus on the main workout flow.

The MVP should include:

* Authentication.
* Exercise library.
* Workout template creation.
* Starting a workout from a template.
* Registering sets with weight, reps, and set type.
* Showing the last performance for each exercise.
* Finishing a workout.
* Viewing workout history.
* Viewing basic exercise history.
* Mobile-friendly interface.

The MVP should avoid:

* Social features.
* Payments.
* AI features.
* Native mobile app development.
* Smartwatch integrations.
* Complex training programs.
* Advanced statistics.
* External integrations.

## Future Versions

After the MVP, the app can evolve with:

* Exercise progression charts.
* Weekly volume tracking.
* Automatic PR detection.
* Best top set tracking.
* Rest timer.
* Favorite exercises.
* Workout duplication.
* Admin dashboard.
* Demo account.
* Landing page.
* Public portfolio page.
* Automated tests.
* CI/CD.
* Offline PWA support.
* Automatic progression suggestions.
* CSV export.
* Public workout templates.
* Multi-week training programs.

## Business Rules

The app must follow these core rules:

* Each user can only access their own workouts, sessions, and history.
* Global exercises are visible to all users.
* Custom exercises are visible only to the user who created them.
* Only admins can create or edit global exercises.
* A workout session can be created from a workout template.
* An in-progress workout session should be resumable.
* Warm-up and feeder sets may be ignored in the main volume calculation.
* Working sets such as top set, back-off, normal, drop set, rest-pause, and failure should count as valid training sets.
* When opening an exercise during a workout, the app should fetch the user's last performance for that exercise.

## Definition of Done for V1

The first version can be considered complete when the user can:

1. Create an account.
2. Log in.
3. View registered exercises.
4. Create a workout template with exercises.
5. Start a workout.
6. Register sets with weight, repetitions, and set type.
7. Finish the workout.
8. View the workout history.
9. Open an exercise and see basic progression.
10. Use the app comfortably on a mobile device.

## Recommended MVP Focus

The best strategy is to build a small, polished app focused on the core flow:

Create workout templates, start a workout quickly, register sets with minimal friction, classify set types correctly, and show whether the user progressed compared to previous sessions.

The app should be simple, fast, and reliable before adding advanced features.
