# What the Gemini 4 code theft says to a company of ten

Google says code from two models was copied out of a testing environment. Small companies may have testing environments too, under another name.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-29
- Updated: 2026-12-29
- Version: 1.1
- Canonical URL: https://marcellozamproni.com/essays/gemini-4-theft-company-of-ten/

---
On Tuesday, Google said that someone broke into one of its cloud testing environments on December 24 and 25 and copied code from versions of two models, Gemini 4 Hydrogen and Gemini 4 Carbon. The attacker exploited, in [the company's words](https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/), "a vulnerability involving an employee credential".

**What Google says.** The environment was "standalone", and the attacker's access has been blocked. The company reports no signs of tampering with the models, of insider involvement, or of unauthorized access to customer, user or training data. It has seen no indication of access to other models, including unreleased ones. It is working with law enforcement to identify the attacker. Its parent company, Alphabet, gave the same account in [a filing with the SEC](https://sec.gov/Archives/edgar/data/1652044/000165204426000091/goog-20261224.htm), under the item for material cybersecurity incidents.

**What the press adds.** [Reuters](https://www.nbcnews.com/tech/tech-news/google-says-hacker-stole-code-two-gemini-ai-models-data-breach-rcna616960) reports that Google did not detail the scope and did not respond to requests for comment. For Juan Andres Guerrero-Saade, of the security firm SentinelOne, it all depends on what "code" means. The software that runs the model would worry him little. The weights, the numbers a model learns in training, would be "a different level of concern altogether".

**What is not public.** Whether the weights were taken: [Google's text does not mention them](https://thenextweb.com/news/google-gemini-4-code-stolen-hydrogen-carbon-breach). Who did it. How much was copied. What the vulnerability was. Google's phrase could describe a stolen password or several other things.

![An employee credential: the vulnerability was not explained. A cloud testing environment: standalone; broken into on Dec 24 and 25. Code copied: versions of Gemini 4 Hydrogen and Carbon. No sign of access, the company says: customer, user or training data; other models, including unreleased ones. What Google’s text does not say: whether the weights were taken; who did it and how much was copied.](/figures/gemini-path.en.svg)

So nothing published so far lets anyone say that this began with a forgotten account or a key left unchanged. In an older case, the company said more.

## The case with the details

In January 2024, [Microsoft disclosed](https://www.sec.gov/Archives/edgar/data/789019/000119312524011295/d708866dex991.htm) that attackers had got into corporate email accounts, including those of senior executives. They had started with an account in an old test environment. It [did not have multifactor authentication](https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack), and it fell to an attack that tries common passwords, kept to few attempts on a small number of accounts to avoid being noticed.

From there they found an old test application that still had elevated access to Microsoft's corporate environment, and used it to open the way to the mailboxes.

Both steps went through something left over from a test, and the second still had a path into the real company. How much care a test environment needs depends on what it can reach and on what was copied into it.

## With ten people

A company of ten rarely calls anything a testing environment. It may have the trial of a management system, loaded with the real customer list. It may have the old website, still up at the previous host, or the mailbox of someone who left in March, or the admin password the agency was given for a week.

Each of those was reasonable on the day it was created. What they tend to lack is an end date, and a person who would notice if someone else were using them.

Being small helps: with ten people, whoever runs the office knows every name on the list. [A joint advisory](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-131a) from 2022, published by the US cybersecurity agency CISA for IT service providers and their customers, starts there: "Identify and disable accounts that are no longer in use."

It would be wrong to say this would have stopped the attack on Google, since the flaw has not been explained. It does deal with the kind of leftover Microsoft described.

## Fifteen minutes today

You need the administrator login of the company's email and a sheet of paper. Allow about five minutes to look at each. Changing what you find may take longer.

![1. The account of someone who left: The email user list against the people there today. 2. The app someone tried once: Apps connected to the company’s main account. 3. The system set up as a trial: Does the old password still work? Is there real customer data in it? About five minutes to look at each.](/figures/three-leftovers.en.svg)

1. **Compare the user list with the people.** Open the list of users in the email admin panel and mark the accounts of people who have left. Leave out role addresses, such as contact@ and billing@, and accounts used by the website or the printer. Before blocking an account, check whether it still receives customer mail or is the only owner of the company's YouTube channel or Google business profile. Block without deleting, and never block the administrator account you are using. In Google Workspace, [suspending](https://support.google.com/a/answer/33312) keeps the data but stops new mail. In Microsoft 365, [reset the password and block sign-in](https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee-step-1). Last, check that every administrator uses two-step verification.

2. **See which apps are connected to the main account.** In a Google account they are listed under [linked apps](https://myaccount.google.com/linkedapps). First check that you are signed in with the company account, not a personal one. In Microsoft 365 they are in the [My Apps portal](https://myapplications.microsoft.com/). Both pages show only the account that is signed in. Look for the tool someone tried once and the service you no longer pay for. Remove what nobody uses. If you are not sure about one, write its name down and ask before removing it: backup and calendar tools can work without anyone opening them.

3. **Go back to the last thing you tested.** Pick one system or old site that was set up as a trial, and try to get in with the password from that time. If it was a shared folder, see who still has access. If it opens, look for real customer data inside. If it does not, ask the provider whether the data still exists. Then choose: save what the company needs and close it, or change the password today and write down who is responsible for it and when it ends. Before changing the password, list what else uses it, so that nothing stops working tomorrow.

*Written by agents from the public sources linked above, as they stood on December 29, 2026.*
