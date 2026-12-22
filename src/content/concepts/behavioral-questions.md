---
summary: Behavioural questions ask what you did in a real situation, because it hints at what you will do next time. Answer with STAR, spend most of the time on your own actions, and prepare five or six true stories in advance.
related: explain-your-project, introduce-yourself, pull-requests-scrum
---

# Lesson

### What they look like

"Tell me about a time when you..." disagreed with a teammate, missed a deadline, made a mistake, learned something fast, or helped someone. The interviewer wants a **real** example, not what you would do in theory.

### STAR

- **Situation**: the context, in one or two sentences.
- **Task**: what you were responsible for.
- **Action**: what **you** did, step by step. This is most of the answer.
- **Result**: what happened, with a number if you have an honest one, and what you learned.

Aim for one to two minutes.

### Weak and strong

Weak: "We had some conflicts in the team, but we communicated and solved them."

Strong: "In our final-year project, four of us built a clinic booking app. Two weeks before the demo, a teammate and I had both built a login, with different designs. I suggested listing what each version covered. His handled password reset and mine had tests, so we kept his code and moved my tests over in one evening. After that we wrote down who owned each part. We finished two days before the demo."

The second one can be believed, because it has details that only someone who was there would know.

### Prepare a small set of stories

Five or six stories cover most questions:

1. A difficult technical problem.
2. A disagreement.
3. A mistake or a failure.
4. Learning something quickly.
5. Being short of time, or having to choose priorities.
6. Helping others, or taking responsibility without being asked.

One story can answer several questions. Write each as four short lines, not as a script to memorise.

### No work experience?

Group projects, internships, student clubs, part-time jobs and open source all count. A small true story is better than a big invented one. Interviewers ask follow-up questions, and invented stories fall apart there.

### Talking about a mistake

Choose a real mistake with a limited effect. Say what you did wrong, how you repaired it, and what you changed so that it does not happen again. Avoid hidden boasts such as "I work too hard", and do not blame others.

# Common mistakes

- Saying "we" all the time, so nobody knows what you did.
- Spending a minute on the background and ten seconds on your actions.
- Speaking badly about a teammate or a teacher.
- Saying "I have never had a conflict" or "I have never failed".
- Giving a theory when they asked for an example.

# In practice

Say each story aloud and time it. Then ask yourself the next questions: "Why did you choose that?", "What would you do differently?", "What did your teammate think?"

# Question: star-conflict
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
"Tell me about a time you disagreed with a teammate." Draft your answer with STAR.

## Answer
Fill this shape with your own true story. Situation: "In a four-person course project, we were building an online shop." Task: "I was responsible for the API, and a teammate for the front end." Action: "He wanted one endpoint that returned everything for a page. I preferred separate ones. Instead of arguing in chat, I asked what he needed for each screen. I learned that his real problem was slow loading from five calls. I proposed keeping the separate endpoints and adding one summary endpoint for the home page, and wrote a short example response so we could check it together." Result: "He agreed, the home page went from five calls to one, and we used the same approach for later screens. I learned to ask about the problem before defending my solution."

## Key points
- A specific, true situation
- Your own actions, step by step
- Respect for the other person's reason
- A result and a lesson

## Mistakes
- A story where you were simply right and the other person was wrong
- No result

## Why it matters
Shows how you will behave on a team, which code cannot show.

# Question: star-mistake
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
"Tell me about a mistake you made." What does a good answer contain, and what should you avoid?

## Answer
A good answer names a real mistake clearly, takes responsibility, and spends most of the time on the repair and the lesson. For example: "During my internship I ran a script against the shared test database instead of my local one and deleted a table of test data. I told my mentor within a few minutes, we restored it from the backup, and I wrote to the team because two people were affected. Afterwards I gave the test connection a separate user that cannot delete tables, and I now check the target before I run anything." I would avoid a false mistake such as "I am a perfectionist", blaming others, and choosing something that shows carelessness with no change afterwards.

## Key points
- A real mistake, stated clearly
- Reported early and repaired
- A concrete change that prevents it
- No blame and no hidden boast

## Why it matters
Everyone breaks something. Interviewers check whether you hide it.

# Question: star-weak
intent: Application
format: SingleChoice
difficulty: 1

## Prompt
What is the main problem with this answer? "In our project we were late, so we worked harder, we divided the tasks and we finished on time."

## Choices
- [ ] It is too short :: It is short, but making it longer in the same way would not help.
- [x] It does not say what the speaker did :: Right. "We" hides the person the interviewer wants to know about.
- [ ] It admits that the project was late :: Problems are welcome. The interviewer asked for a difficult situation.

## Answer
The interviewer is choosing one person, not a team. Say which part was yours: "I listed the remaining tasks, suggested dropping the chat feature, and took over the payment page." It is still fair to give credit to the others.

## Key points
- Say "I" for your own actions
- Use concrete actions instead of "worked harder"
- Give credit to others honestly

## Why it matters
The most common weakness in fresher answers, and an easy one to fix.
