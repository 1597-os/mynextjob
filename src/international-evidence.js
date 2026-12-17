import { canonicalCountry, placeFromLooseText, regionsInclude } from './places.js';
const sponsorship = String.raw `(?:(?:employment[- ]based |work |immigration )?(?:visa|work permit|h[- ]?1b) sponsorship|(?:employment[- ]based|immigration) sponsorship)`;
const sponsorVisa = String.raw `sponsor(?:ing)?\s+(?:\w+\s+){0,4}(?:visas?|work permits?|h[- ]?1b)\b`;
const refusal = new RegExp([
    String.raw `\b(?:is|are) not (?:currently )?sponsoring (?:U\.?S\.? )?(?:employment |work )?visas?\b`,
    `\\bno ${sponsorship}\\b(?! (?:is )?(?:needed|required|necessary))`,
    `\\b${sponsorship}\\s*(?::|[-–—])?\\s*(?:(?:is|will be) )?(?:not (?:available|offered|provided|supported)|unavailable|no\\b)`,
    `\\b(?:cannot|can['’]t|unable to|(?:will|do|does) not|won['’]t|don['’]t|doesn['’]t) (?:${sponsorVisa}|sponsor (?:candidates|applicants)|(?:provide|offer|support) ${sponsorship})\\b`,
    String.raw `\bwithout (?:(?:current or future|now or in the future|employer|employment|visa|immigration) )*sponsorship\b`,
    String.raw `\b(?:now or in the future|currently or in the future)\b.{0,70}\b(?:require|need)\b.{0,35}\bsponsorship\b`,
].join('|'), 'i');
const offer = new RegExp([
    String.raw `\bwe (?:do )?sponsor and take over sponsorship of (?:employment |work )?visas? for this (?:role|position)\b`,
    String.raw `\bvisa sponsorship\s*:\s*we (?:do )?sponsor visas?\b`,
    `\\b${sponsorship}\\s*(?::|[-–—])?\\s*(?:(?:is|will be) )?(?:available|offered|provided|supported|yes)\\b`,
    `^(?:we )?(?:will|can) (?:${sponsorVisa}|(?:provide|offer) ${sponsorship})\\b`,
    `\\b(?:we (?:offer|provide) ${sponsorship}|we ${sponsorVisa})\\b(?=[^.!?]*\\b(?:this|the) (?:role|position|opening|job)\\b)`,
].join('|'), 'i');
const visaTopic = new RegExp(`\\b(?:${sponsorship}|${sponsorVisa})\\b`, 'i');
const applicantNeed = /\b(?:may|might|could) (?:need|require)\b/i;
const conditional = /\b(?:may|might|could|potentially|case[- ]by[- ]case|subject to|depending on|if eligible|for (?:eligible|qualifying|exceptional|select) (?:candidates|applicants)|can be considered|will consider|open to considering)\b/i;
const otherRoles = /\b(?:(?:some|other|certain|select|many|eligible) (?:roles|positions|jobs|openings)|(?:as a|across the) company)\b/i;
const question = /\?\s*$/;
const genericVisa = /\b(?:historically|in the past|previously|licensed sponsor|company policy|sponsorship policy|immigration benefits|sponsorship (?:is )?available (?:at|across))\b/i;
const world = String.raw `(?:world[ -]?wide|globally|anywhere(?: in the world|(?! (?:in|within|across|throughout|inside)\b))|(?:all|any) countr(?:ies|y)|(?:around|across) the (?:world|globe))`;
const remote = String.raw `(?:(?:fully |100% )?remote)`;
const worldwideLabel = new RegExp(`^(?:(?:(?:location|work location|job location|workplace|remote location): *|home[ -]based *[-–—] *))?(?:${remote}[\\s,:/()–—-]+)?${world}(?:[\\s,:/()–—-]+${remote})?[).!]*$`, 'i');
const worldwideRole = new RegExp([
    `^(?:${remote}[\\s,:/()–—-]+${world}|${world}[\\s,:/()–—-]+remote)(?=$|[.!(),;:–—]|\\s+(?:role|position|job|opening|but|except|with)\\b)`,
    `\\b(?:this (?:role|position|job) is|this (?:role|position|job) (?:can|may) be (?:performed|based)|you (?:can|may) work|work remotely|you['’]ll work|we (?:are hiring|hire for this (?:role|position))|(?:we (?:welcome|accept)|open to) (?:applicants|candidates|applications)) (?:${remote} )?(?:from )?${world}\\b`,
    `^(?:work|apply) from ${world}\\b`,
    `\\b(?:candidates|applicants) (?:can|may) (?:apply|be based|work) (?:from |in )?${world}\\b`,
].join('|'), 'i');
const unrelatedRemote = /\b(?:not (?:open|available|eligible|permitted)|job boards?|job listings?|browse|newsletter|global benefits|work[- ]from[- ]anywhere (?:policy|benefit|allowance|stipend)|(?:up to|for) \d+ (?:days?|weeks?|months?)|while (?:traveling|travelling)|if approved|subject to (?:approval|eligibility))\b/i;
const regionalHours = /\b(?:must|required|need to)\b.{0,65}\b(?:work|overlap|cover)\b.{0,45}\b(?:U\.?S\.?|UK|Pacific|Eastern|Central|Mountain|European|[ECMP][SD]T) (?:business |working )?hours\b/i;
const timezone = String.raw `(?:time[ -]?zones?|(?:UTC|GMT)(?:\s*[+−-]\s*\d{1,2}(?::\d{2})?)?|[ECMP][SD]T|[EC]ET|BST|IST|AEST|AEDT)`;
const regionClause = /\b(?:based (?:in|within)|located in|working (?:in|within)|remote (?:in|within|from)) (?:the )?(?:EMEA|APAC|LATAM|Americas|Europe(?:an)?|North America|USA?|UK|Canada|India|EU|Australia|Africa|Asia)\b|\b(?:EMEA|APAC|LATAM|Americas|European|Pacific|Eastern|US|EU) (?:working hours|time[ -]?zones? only)\b/i;
const geographicLimit = /\b(?:(?:must|need to|required to|requires? (?:candidates|applicants|you) to|should already) (?:currently |already |be (?:currently |already )?able to )?(?:be (?:located|based|resident)|reside|live|relocate|commute)|(?:only (?:open|available) to|limited to|restricted to|only (?:hire|consider|accept))|(?:applicants|candidates) (?:based|located|residing)|(?:only hiring|hiring only|open only|only open) (?:in|to|from)|(?:country|residency|residence) (?:requirements?|restrictions?)|(?:eligible|approved|supported) (?:countries|jurisdictions)|(?:except|excluding) (?:for )?(?:candidates|applicants|residents|countries))\b/i;
const legalLimit = /\b(?:(?:legally |currently )?authori[sz](?:ed|ation) to work|(?:legal |existing |valid )?right to work|(?:valid |existing )?work (?:permit|authori[sz]ation)|(?:citizenship|permanent residency|residence permit))\b/i;
const required = /\b(?:must|need(?:s)? to|required|requirement|only|eligib\w*|have to)\b/i;
const locationZone = new RegExp(`^\\b${timezone}\\b`, 'i');
const timezoneLimit = new RegExp(`(?:\\b(?:must|required|need to|only|within|overlap|aligned|core hours|working hours)\\b.{0,90}\\b${timezone}\\b|\\b${timezone}\\b.{0,45}\\b(?:required|overlap|only|working hours)\\b)`, 'i');
const boundedAnywhere = /\banywhere (?:in|within|across|throughout|inside) (?!the world\b|the globe\b)/i;
const locationPrefix = /^(?:(?:job |work )?location:|(?:fully |100% )?remote(?:ly)?\s*(?:[-–—:,(]|\bin\b|\bfrom\b)|based in\b)\s*/i;
const neutralLocation = /^(?:(?:fully |100% )?remote(?:[- ]first)?|work from home|wfh|flexible|distributed|global|international|unspecified|n\/?a|only)$/i;
function locationRestriction(location) {
    const parts = location.replace(locationPrefix, '').split(/\s*[,;|/()]\s*|\s+[-–—]\s+/);
    return parts.some((part) => {
        const value = part.trim();
        if (boundedAnywhere.test(value))
            return true;
        if (!value || worldwideLabel.test(value) || neutralLocation.test(value))
            return false;
        return Boolean(placeFromLooseText(value) || regionsInclude(value, []) !== null || locationZone.test(value));
    });
}
function statements(text) {
    return text
        .replace(/<\/?(?:p|div|li|ul|ol|br|h[1-6])\b[^>]*>/gi, '\n')
        .replace(/<[^<>]*>/g, '')
        .replace(/&(?:nbsp|#160);/gi, ' ')
        .replace(/&(?:rsquo|#39|#x27);/gi, '’')
        .replace(/&(?:ndash|mdash);/gi, '—')
        .split(/\r?\n|(?<=[!?])\s+|(?<=(?<!\b[A-Z])\.)\s+|\s*[•●]\s*/)
        .map((line) => line
        .replace(/^\s*(?:[-*]\s+)?/, '')
        .replace(/\s+/g, ' ')
        .trim())
        .filter(Boolean);
}
export function internationalEvidence(text, location) {
    const lines = statements(text);
    const postedLocation = location.trim();
    const locationQuote = !/^anywhere$/i.test(postedLocation) && worldwideLabel.test(postedLocation)
        ? postedLocation
        : (postedLocation.split(/\s*[;|,()]\s*/).find((part) => !/^anywhere$/i.test(part) && worldwideLabel.test(part)) ??
            null);
    const remoteQuote = locationQuote ??
        lines.find((line) => /^(?:this|the) role is fully remote and based on a work-from-anywhere policy[.!]?$/i.test(line) ||
            (!question.test(line) &&
                !/^(?:anywhere|some postings|other (?:roles|jobs|posts))\b/i.test(line) &&
                !unrelatedRemote.test(line) &&
                (worldwideLabel.test(line) || worldwideRole.test(line)))) ??
        null;
    const remoteWork = /\b(?:remote(?:ly)?|home[ -]based|work from (?:home|anywhere))\b/i.test(location + ' ' + remoteQuote);
    const onsite = /\b(?:on[ -]?site|in[ -]?person|hybrid)\b/i.test(location) ||
        /\b(?:this (?:position|role|job) is|you must work) (?:an? |fully )?(?:on[ -]?site|in[ -]?person|hybrid)\b/i.test(text);
    const restriction = (locationRestriction(postedLocation) ? postedLocation : null) ??
        lines.find((line) => !question.test(line) &&
            (geographicLimit.test(line) ||
                /\b(?:hir(?:e|ing)|employ(?:ing)?|accept(?:ing)? (?:applicants|candidates)) (?:only (?:in|from|within)|(?:in|from|within) [\w -]{1,45} only)\b/i.test(line) ||
                regionClause.test(line) ||
                boundedAnywhere.test(line) ||
                (legalLimit.test(line) && required.test(line)) ||
                timezoneLimit.test(line) ||
                regionalHours.test(line) ||
                (locationPrefix.test(line) && locationRestriction(line)) ||
                /\b(?:on[- ]site|in[- ]office)\b.{0,55}\b(?:required|days? (?:a|per) week)\b/i.test(line) ||
                (/\b(?:except|excluding)\b/i.test(line) && (worldwideRole.test(line) || worldwideLabel.test(line))))) ??
        null;
    const visaLines = lines.filter((line) => !question.test(line) && !otherRoles.test(line));
    const refused = visaLines.find((line) => refusal.test(line));
    const categoryLimit = visaLines.find(line => /\b(?:not sponsoring|cannot sponsor|do not sponsor)\s+(?:f-?1|opt|stem opt|j-?1|h-?1b)\b/i.test(line));
    const limitedOffer = visaLines.find((line) => offer.test(line) && /\b(?:transfers?[ -]only|only (?:for )?(?:h[- ]?1b )?transfers?|only (?:for |if ).{0,70}\b(?:existing|current|already|hold|have)\b.{0,30}\b(?:visa|permit|authori[sz]ation)s?)\b/i.test(line));
    const qualified = limitedOffer ?? categoryLimit ?? visaLines.find((line) => !genericVisa.test(line) && visaTopic.test(line) && conditional.test(line) && !applicantNeed.test(line));
    const existingRights = visaLines.find((line) => /\b(?:must|required|need to|only|current)\b.{0,90}\b(?:permanent(?:ly)? (?:basis|work|resident)|permanently authori[sz]ed|citizens? or permanent residents?|continuing (?:work )?visa sponsorship)\b/i.test(line) && /\b(?:work|resident|citizen|employ\w*)\b/i.test(line));
    const offered = visaLines.find((line) => !genericVisa.test(line) && offer.test(line));
    if (offered && !refused && existingRights) {
        return {
            visa: 'conditional',
            visaQuote: existingRights,
            worldwide: false,
            remoteQuote,
            restriction: existingRights,
        };
    }
    const next = offered ? visaLines[visaLines.indexOf(offered) + 1] : undefined;
    const caveat = next &&
        /\b(?:sponsor\w*|visas?|h[- ]?1b|work authori[sz]ation)\b/i.test(next) &&
        /\b(?:however|only|unable|not|cannot|depending|case.by.case|aren['’]t|subject to)\b/i.test(next)
        ? next
        : undefined;
    if (offered &&
        !refused &&
        caveat &&
        /\b(?:transfer[s -]*only|only (?:support |sponsor )?(?:h[- ]?1b )?transfers?|existing (?:visa|work authorization) required)\b/i.test(caveat)) {
        return { visa: 'conditional', visaQuote: caveat, worldwide: false, remoteQuote, restriction: caveat };
    }
    const visaQuote = refused ?? qualified ?? (offered && caveat ? offered + ' ' + caveat : offered) ?? null;
    const visa = refused ? 'refused' : qualified ? 'conditional' : offered ? 'offered' : 'unknown';
    return { visa, visaQuote, worldwide: remoteWork && !onsite && remoteQuote !== null && restriction === null, remoteQuote, restriction };
}
export function internationalMatch(text, location, mode, countries = []) {
    if (/^(?:don['’]t see what|general application|expression of interest|join our talent (?:pool|network)|open application)\b/i.test(text.trim()))
        return null;
    const result = internationalEvidence(text, location);
    const quote = result.visaQuote;
    const destination = quote?.match(/\b(?:visas?|sponsorship|work permits?) (?:only )?(?:to|in|for) (?:the )?([^;,.!?\n]+)/i)?.[1];
    const country = destination && placeFromLooseText(destination)?.country;
    const office = placeFromLooseText(location)?.country;
    const destinations = countries.map((c) => canonicalCountry(c));
    const mismatch = destinations.length > 0 &&
        (country
            ? !destinations.includes(country)
            : ![office, ...location.split(/[,;|/]/).map((l) => placeFromLooseText(l)?.country)].some((c) => !!c && destinations.includes(c)));
    const conflict = mismatch || (country && country !== office);
    const sponsored = mode !== 'worldwide_remote' && result.visa === 'offered' && quote && !conflict;
    const global = mode !== 'visa_sponsorship' && result.worldwide && result.remoteQuote;
    if (!sponsored && !global)
        return null;
    const visa = sponsored && quote.length <= 600 ? quote : null;
    const remote = global && global.length <= 600 ? global : null;
    if (!visa && !remote)
        return null;
    return {
        ...(visa ? { untrusted_sponsorship_quote: visa } : {}),
        ...(remote ? { untrusted_worldwide_quote: remote } : {}),
    };
}
