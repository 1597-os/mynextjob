const normalizeKey = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const COUNTRY_TABLE = [
    { name: 'Afghanistan', iso2: 'AF', iso3: 'AFG', aliases: [] },
    { name: 'Albania', iso2: 'AL', iso3: 'ALB', aliases: [] },
    { name: 'Algeria', iso2: 'DZ', iso3: 'DZA', aliases: [] },
    { name: 'Angola', iso2: 'AO', iso3: 'AGO', aliases: [] },
    { name: 'Argentina', iso2: 'AR', iso3: 'ARG', aliases: [] },
    { name: 'Armenia', iso2: 'AM', iso3: 'ARM', aliases: [] },
    { name: 'Australia', iso2: 'AU', iso3: 'AUS', aliases: [] },
    { name: 'Austria', iso2: 'AT', iso3: 'AUT', aliases: [] },
    { name: 'Azerbaijan', iso2: 'AZ', iso3: 'AZE', aliases: [] },
    { name: 'Bahrain', iso2: 'BH', iso3: 'BHR', aliases: [] },
    { name: 'Bangladesh', iso2: 'BD', iso3: 'BGD', aliases: [] },
    { name: 'Belarus', iso2: 'BY', iso3: 'BLR', aliases: [] },
    { name: 'Belgium', iso2: 'BE', iso3: 'BEL', aliases: [] },
    { name: 'Benin', iso2: 'BJ', iso3: 'BEN', aliases: [] },
    { name: 'Bolivia', iso2: 'BO', iso3: 'BOL', aliases: [] },
    { name: 'Bosnia and Herzegovina', iso2: 'BA', iso3: 'BIH', aliases: [] },
    { name: 'Botswana', iso2: 'BW', iso3: 'BWA', aliases: [] },
    { name: 'Brazil', iso2: 'BR', iso3: 'BRA', aliases: ['Brasil'] },
    { name: 'Bulgaria', iso2: 'BG', iso3: 'BGR', aliases: [] },
    { name: 'Burkina Faso', iso2: 'BF', iso3: 'BFA', aliases: [] },
    { name: 'Cambodia', iso2: 'KH', iso3: 'KHM', aliases: [] },
    { name: 'Cameroon', iso2: 'CM', iso3: 'CMR', aliases: [] },
    { name: 'Canada', iso2: 'CA', iso3: 'CAN', aliases: [] },
    { name: 'Chad', iso2: 'TD', iso3: 'TCD', aliases: [] },
    { name: 'Chile', iso2: 'CL', iso3: 'CHL', aliases: [] },
    { name: 'China', iso2: 'CN', iso3: 'CHN', aliases: ["People's Republic of China"] },
    { name: 'Colombia', iso2: 'CO', iso3: 'COL', aliases: [] },
    { name: 'Costa Rica', iso2: 'CR', iso3: 'CRI', aliases: [] },
    { name: 'Croatia', iso2: 'HR', iso3: 'HRV', aliases: [] },
    { name: 'Cuba', iso2: 'CU', iso3: 'CUB', aliases: [] },
    { name: 'Cyprus', iso2: 'CY', iso3: 'CYP', aliases: [] },
    { name: 'Czechia', iso2: 'CZ', iso3: 'CZE', aliases: ['Czech Republic'] },
    { name: 'Democratic Republic of the Congo', iso2: 'CD', iso3: 'COD', aliases: ['DR Congo', 'DRC', 'Congo-Kinshasa'] },
    { name: 'Denmark', iso2: 'DK', iso3: 'DNK', aliases: [] },
    { name: 'Dominican Republic', iso2: 'DO', iso3: 'DOM', aliases: [] },
    { name: 'Ecuador', iso2: 'EC', iso3: 'ECU', aliases: [] },
    { name: 'Egypt', iso2: 'EG', iso3: 'EGY', aliases: [] },
    { name: 'El Salvador', iso2: 'SV', iso3: 'SLV', aliases: [] },
    { name: 'Estonia', iso2: 'EE', iso3: 'EST', aliases: [] },
    { name: 'Ethiopia', iso2: 'ET', iso3: 'ETH', aliases: [] },
    { name: 'Finland', iso2: 'FI', iso3: 'FIN', aliases: [] },
    { name: 'France', iso2: 'FR', iso3: 'FRA', aliases: [] },
    { name: 'Georgia', iso2: 'GE', iso3: 'GEO', aliases: [] },
    { name: 'Germany', iso2: 'DE', iso3: 'DEU', aliases: ['Deutschland', 'Federal Republic of Germany'] },
    { name: 'Ghana', iso2: 'GH', iso3: 'GHA', aliases: [] },
    { name: 'Greece', iso2: 'GR', iso3: 'GRC', aliases: [] },
    { name: 'Guatemala', iso2: 'GT', iso3: 'GTM', aliases: [] },
    { name: 'Guinea', iso2: 'GN', iso3: 'GIN', aliases: [] },
    { name: 'Haiti', iso2: 'HT', iso3: 'HTI', aliases: [] },
    { name: 'Honduras', iso2: 'HN', iso3: 'HND', aliases: [] },
    { name: 'Hong Kong', iso2: 'HK', iso3: 'HKG', aliases: [] },
    { name: 'Hungary', iso2: 'HU', iso3: 'HUN', aliases: [] },
    { name: 'Iceland', iso2: 'IS', iso3: 'ISL', aliases: [] },
    { name: 'India', iso2: 'IN', iso3: 'IND', aliases: ['Bharat', 'Republic of India'] },
    { name: 'Indonesia', iso2: 'ID', iso3: 'IDN', aliases: [] },
    { name: 'Iran', iso2: 'IR', iso3: 'IRN', aliases: [] },
    { name: 'Iraq', iso2: 'IQ', iso3: 'IRQ', aliases: [] },
    { name: 'Ireland', iso2: 'IE', iso3: 'IRL', aliases: ['Republic of Ireland'] },
    { name: 'Israel', iso2: 'IL', iso3: 'ISR', aliases: [] },
    { name: 'Italy', iso2: 'IT', iso3: 'ITA', aliases: [] },
    { name: 'Ivory Coast', iso2: 'CI', iso3: 'CIV', aliases: ["Côte d'Ivoire", 'Cote dIvoire'] },
    { name: 'Jamaica', iso2: 'JM', iso3: 'JAM', aliases: [] },
    { name: 'Japan', iso2: 'JP', iso3: 'JPN', aliases: [] },
    { name: 'Jordan', iso2: 'JO', iso3: 'JOR', aliases: [] },
    { name: 'Kazakhstan', iso2: 'KZ', iso3: 'KAZ', aliases: [] },
    { name: 'Kenya', iso2: 'KE', iso3: 'KEN', aliases: [] },
    { name: 'Kuwait', iso2: 'KW', iso3: 'KWT', aliases: [] },
    { name: 'Kyrgyzstan', iso2: 'KG', iso3: 'KGZ', aliases: [] },
    { name: 'Laos', iso2: 'LA', iso3: 'LAO', aliases: [] },
    { name: 'Latvia', iso2: 'LV', iso3: 'LVA', aliases: [] },
    { name: 'Lebanon', iso2: 'LB', iso3: 'LBN', aliases: [] },
    { name: 'Libya', iso2: 'LY', iso3: 'LBY', aliases: [] },
    { name: 'Lithuania', iso2: 'LT', iso3: 'LTU', aliases: [] },
    { name: 'Luxembourg', iso2: 'LU', iso3: 'LUX', aliases: [] },
    { name: 'Madagascar', iso2: 'MG', iso3: 'MDG', aliases: [] },
    { name: 'Malawi', iso2: 'MW', iso3: 'MWI', aliases: [] },
    { name: 'Malaysia', iso2: 'MY', iso3: 'MYS', aliases: [] },
    { name: 'Mali', iso2: 'ML', iso3: 'MLI', aliases: [] },
    { name: 'Malta', iso2: 'MT', iso3: 'MLT', aliases: [] },
    { name: 'Mauritius', iso2: 'MU', iso3: 'MUS', aliases: [] },
    { name: 'Mexico', iso2: 'MX', iso3: 'MEX', aliases: [] },
    { name: 'Moldova', iso2: 'MD', iso3: 'MDA', aliases: [] },
    { name: 'Mongolia', iso2: 'MN', iso3: 'MNG', aliases: [] },
    { name: 'Morocco', iso2: 'MA', iso3: 'MAR', aliases: [] },
    { name: 'Mozambique', iso2: 'MZ', iso3: 'MOZ', aliases: [] },
    { name: 'Myanmar', iso2: 'MM', iso3: 'MMR', aliases: ['Burma'] },
    { name: 'Nepal', iso2: 'NP', iso3: 'NPL', aliases: [] },
    { name: 'Netherlands', iso2: 'NL', iso3: 'NLD', aliases: ['Holland', 'The Netherlands'] },
    { name: 'New Zealand', iso2: 'NZ', iso3: 'NZL', aliases: [] },
    { name: 'Niger', iso2: 'NE', iso3: 'NER', aliases: [] },
    { name: 'Nigeria', iso2: 'NG', iso3: 'NGA', aliases: [] },
    { name: 'North Korea', iso2: 'KP', iso3: 'PRK', aliases: ['DPRK', 'Democratic Peoples Republic of Korea'] },
    { name: 'Norway', iso2: 'NO', iso3: 'NOR', aliases: [] },
    { name: 'Oman', iso2: 'OM', iso3: 'OMN', aliases: [] },
    { name: 'Pakistan', iso2: 'PK', iso3: 'PAK', aliases: [] },
    { name: 'Panama', iso2: 'PA', iso3: 'PAN', aliases: [] },
    { name: 'Papua New Guinea', iso2: 'PG', iso3: 'PNG', aliases: [] },
    { name: 'Paraguay', iso2: 'PY', iso3: 'PRY', aliases: [] },
    { name: 'Peru', iso2: 'PE', iso3: 'PER', aliases: [] },
    { name: 'Philippines', iso2: 'PH', iso3: 'PHL', aliases: [] },
    { name: 'Poland', iso2: 'PL', iso3: 'POL', aliases: [] },
    { name: 'Portugal', iso2: 'PT', iso3: 'PRT', aliases: [] },
    { name: 'Qatar', iso2: 'QA', iso3: 'QAT', aliases: [] },
    { name: 'Romania', iso2: 'RO', iso3: 'ROU', aliases: [] },
    { name: 'Russia', iso2: 'RU', iso3: 'RUS', aliases: ['Russian Federation'] },
    { name: 'Rwanda', iso2: 'RW', iso3: 'RWA', aliases: [] },
    { name: 'Saudi Arabia', iso2: 'SA', iso3: 'SAU', aliases: [] },
    { name: 'Senegal', iso2: 'SN', iso3: 'SEN', aliases: [] },
    { name: 'Serbia', iso2: 'RS', iso3: 'SRB', aliases: [] },
    { name: 'Singapore', iso2: 'SG', iso3: 'SGP', aliases: [] },
    { name: 'Slovakia', iso2: 'SK', iso3: 'SVK', aliases: [] },
    { name: 'Slovenia', iso2: 'SI', iso3: 'SVN', aliases: [] },
    { name: 'Somalia', iso2: 'SO', iso3: 'SOM', aliases: [] },
    { name: 'South Africa', iso2: 'ZA', iso3: 'ZAF', aliases: [] },
    { name: 'South Korea', iso2: 'KR', iso3: 'KOR', aliases: ['Korea', 'Republic of Korea'] },
    { name: 'South Sudan', iso2: 'SS', iso3: 'SSD', aliases: [] },
    { name: 'Spain', iso2: 'ES', iso3: 'ESP', aliases: [] },
    { name: 'Sri Lanka', iso2: 'LK', iso3: 'LKA', aliases: [] },
    { name: 'Sudan', iso2: 'SD', iso3: 'SDN', aliases: [] },
    { name: 'Sweden', iso2: 'SE', iso3: 'SWE', aliases: [] },
    { name: 'Switzerland', iso2: 'CH', iso3: 'CHE', aliases: [] },
    { name: 'Syria', iso2: 'SY', iso3: 'SYR', aliases: [] },
    { name: 'Taiwan', iso2: 'TW', iso3: 'TWN', aliases: [] },
    { name: 'Tajikistan', iso2: 'TJ', iso3: 'TJK', aliases: [] },
    { name: 'Tanzania', iso2: 'TZ', iso3: 'TZA', aliases: [] },
    { name: 'Thailand', iso2: 'TH', iso3: 'THA', aliases: [] },
    { name: 'Togo', iso2: 'TG', iso3: 'TGO', aliases: [] },
    { name: 'Trinidad and Tobago', iso2: 'TT', iso3: 'TTO', aliases: [] },
    { name: 'Tunisia', iso2: 'TN', iso3: 'TUN', aliases: [] },
    { name: 'Turkey', iso2: 'TR', iso3: 'TUR', aliases: ['Türkiye', 'Turkiye'] },
    { name: 'Turkmenistan', iso2: 'TM', iso3: 'TKM', aliases: [] },
    { name: 'Uganda', iso2: 'UG', iso3: 'UGA', aliases: [] },
    { name: 'Ukraine', iso2: 'UA', iso3: 'UKR', aliases: [] },
    { name: 'United Arab Emirates', iso2: 'AE', iso3: 'ARE', aliases: ['UAE', 'Emirates'] },
    { name: 'United Kingdom', iso2: 'GB', iso3: 'GBR', aliases: ['UK', 'Great Britain', 'England', 'Britain'] },
    { name: 'United States', iso2: 'US', iso3: 'USA', aliases: ['United States of America', 'US of A', 'U.S.', 'U.S.A.', 'America'] },
    { name: 'Uruguay', iso2: 'UY', iso3: 'URY', aliases: [] },
    { name: 'Uzbekistan', iso2: 'UZ', iso3: 'UZB', aliases: [] },
    { name: 'Venezuela', iso2: 'VE', iso3: 'VEN', aliases: [] },
    { name: 'Vietnam', iso2: 'VN', iso3: 'VNM', aliases: [] },
    { name: 'Yemen', iso2: 'YE', iso3: 'YEM', aliases: [] },
    { name: 'Zambia', iso2: 'ZM', iso3: 'ZMB', aliases: [] },
    { name: 'Zimbabwe', iso2: 'ZW', iso3: 'ZWE', aliases: [] },
];
const COUNTRY_BY_KEY = new Map();
for (const c of COUNTRY_TABLE) {
    COUNTRY_BY_KEY.set(normalizeKey(c.name), c.name);
    COUNTRY_BY_KEY.set(normalizeKey(c.iso2), c.name);
    COUNTRY_BY_KEY.set(normalizeKey(c.iso3), c.name);
    for (const a of c.aliases)
        COUNTRY_BY_KEY.set(normalizeKey(a), c.name);
}
const AMBIGUOUS_CODE_KEYS = new Set(['in', 'us', 'is', 'at', 'be', 'it', 'no', 'so', 'do', 'la', 'id', 'cd', 'am']);
export const CITY_ALIASES = new Map([
    ['bangalore', 'Bengaluru'],
    ['bengaluru urban', 'Bengaluru'],
    ['gurgaon', 'Gurugram'],
    ['bombay', 'Mumbai'],
    ['madras', 'Chennai'],
    ['calcutta', 'Kolkata'],
    ['poona', 'Pune'],
    ['new delhi', 'Delhi'],
    ['delhi ncr', 'Delhi'],
    ['ncr', 'Delhi'],
    ['trivandrum', 'Thiruvananthapuram'],
    ['cochin', 'Kochi'],
    ['mysore', 'Mysuru'],
    ['baroda', 'Vadodara'],
    ['mangalore', 'Mangaluru'],
    ['hubli', 'Hubballi'],
    ['belgaum', 'Belagavi'],
    ['pondicherry', 'Puducherry'],
    ['vizag', 'Visakhapatnam'],
    ['nyc', 'New York'],
    ['new york city', 'New York'],
    ['sf', 'San Francisco'],
    ['san francisco bay area', 'San Francisco'],
]);
export const KNOWN_CITIES = new Map([
    ['bengaluru', { name: 'Bengaluru', country: 'India' }],
    ['mumbai', { name: 'Mumbai', country: 'India' }],
    ['delhi', { name: 'Delhi', country: 'India' }],
    ['hyderabad', { name: 'Hyderabad', country: 'India' }],
    ['chennai', { name: 'Chennai', country: 'India' }],
    ['kolkata', { name: 'Kolkata', country: 'India' }],
    ['pune', { name: 'Pune', country: 'India' }],
    ['ahmedabad', { name: 'Ahmedabad', country: 'India' }],
    ['jaipur', { name: 'Jaipur', country: 'India' }],
    ['surat', { name: 'Surat', country: 'India' }],
    ['lucknow', { name: 'Lucknow', country: 'India' }],
    ['kanpur', { name: 'Kanpur', country: 'India' }],
    ['nagpur', { name: 'Nagpur', country: 'India' }],
    ['indore', { name: 'Indore', country: 'India' }],
    ['thane', { name: 'Thane', country: 'India' }],
    ['bhopal', { name: 'Bhopal', country: 'India' }],
    ['visakhapatnam', { name: 'Visakhapatnam', country: 'India' }],
    ['patna', { name: 'Patna', country: 'India' }],
    ['vadodara', { name: 'Vadodara', country: 'India' }],
    ['ghaziabad', { name: 'Ghaziabad', country: 'India' }],
    ['ludhiana', { name: 'Ludhiana', country: 'India' }],
    ['agra', { name: 'Agra', country: 'India' }],
    ['nashik', { name: 'Nashik', country: 'India' }],
    ['faridabad', { name: 'Faridabad', country: 'India' }],
    ['meerut', { name: 'Meerut', country: 'India' }],
    ['rajkot', { name: 'Rajkot', country: 'India' }],
    ['varanasi', { name: 'Varanasi', country: 'India' }],
    ['srinagar', { name: 'Srinagar', country: 'India' }],
    ['aurangabad', { name: 'Aurangabad', country: 'India' }],
    ['dhanbad', { name: 'Dhanbad', country: 'India' }],
    ['amritsar', { name: 'Amritsar', country: 'India' }],
    ['navi mumbai', { name: 'Navi Mumbai', country: 'India' }],
    ['prayagraj', { name: 'Prayagraj', country: 'India' }],
    ['ranchi', { name: 'Ranchi', country: 'India' }],
    ['howrah', { name: 'Howrah', country: 'India' }],
    ['coimbatore', { name: 'Coimbatore', country: 'India' }],
    ['jabalpur', { name: 'Jabalpur', country: 'India' }],
    ['gwalior', { name: 'Gwalior', country: 'India' }],
    ['vijayawada', { name: 'Vijayawada', country: 'India' }],
    ['jodhpur', { name: 'Jodhpur', country: 'India' }],
    ['madurai', { name: 'Madurai', country: 'India' }],
    ['raipur', { name: 'Raipur', country: 'India' }],
    ['kota', { name: 'Kota', country: 'India' }],
    ['guwahati', { name: 'Guwahati', country: 'India' }],
    ['chandigarh', { name: 'Chandigarh', country: 'India' }],
    ['solapur', { name: 'Solapur', country: 'India' }],
    ['hubballi', { name: 'Hubballi', country: 'India' }],
    ['tiruchirappalli', { name: 'Tiruchirappalli', country: 'India' }],
    ['mysuru', { name: 'Mysuru', country: 'India' }],
    ['tiruppur', { name: 'Tiruppur', country: 'India' }],
    ['gurugram', { name: 'Gurugram', country: 'India' }],
    ['jalandhar', { name: 'Jalandhar', country: 'India' }],
    ['bhubaneswar', { name: 'Bhubaneswar', country: 'India' }],
    ['salem', { name: 'Salem', country: 'India' }],
    ['warangal', { name: 'Warangal', country: 'India' }],
    ['guntur', { name: 'Guntur', country: 'India' }],
    ['noida', { name: 'Noida', country: 'India' }],
    ['jamshedpur', { name: 'Jamshedpur', country: 'India' }],
    ['kochi', { name: 'Kochi', country: 'India' }],
    ['dehradun', { name: 'Dehradun', country: 'India' }],
    ['thiruvananthapuram', { name: 'Thiruvananthapuram', country: 'India' }],
    ['puducherry', { name: 'Puducherry', country: 'India' }],
    ['mangaluru', { name: 'Mangaluru', country: 'India' }],
    ['belagavi', { name: 'Belagavi', country: 'India' }],
    ['kozhikode', { name: 'Kozhikode', country: 'India' }],
    ['thrissur', { name: 'Thrissur', country: 'India' }],
    ['nagercoil', { name: 'Nagercoil', country: 'India' }],
    ['vellore', { name: 'Vellore', country: 'India' }],
    ['erode', { name: 'Erode', country: 'India' }],
    ['dharwad', { name: 'Dharwad', country: 'India' }],
    ['rourkela', { name: 'Rourkela', country: 'India' }],
    ['cuttack', { name: 'Cuttack', country: 'India' }],
    ['udaipur', { name: 'Udaipur', country: 'India' }],
    ['shillong', { name: 'Shillong', country: 'India' }],
    ['gangtok', { name: 'Gangtok', country: 'India' }],
    ['panaji', { name: 'Panaji', country: 'India' }],
    ['gandhinagar', { name: 'Gandhinagar', country: 'India' }],
    ['new york', { name: 'New York', country: 'United States' }],
    ['san francisco', { name: 'San Francisco', country: 'United States' }],
    ['seattle', { name: 'Seattle', country: 'United States' }],
    ['austin', { name: 'Austin', country: 'United States' }],
    ['boston', { name: 'Boston', country: 'United States' }],
    ['san jose', { name: 'San Jose', country: 'United States' }],
    ['los angeles', { name: 'Los Angeles', country: 'United States' }],
    ['chicago', { name: 'Chicago', country: 'United States' }],
    ['denver', { name: 'Denver', country: 'United States' }],
    ['washington', { name: 'Washington', country: 'United States' }],
    ['atlanta', { name: 'Atlanta', country: 'United States' }],
    ['dallas', { name: 'Dallas', country: 'United States' }],
    ['san diego', { name: 'San Diego', country: 'United States' }],
    ['portland', { name: 'Portland', country: 'United States' }],
    ['philadelphia', { name: 'Philadelphia', country: 'United States' }],
    ['raleigh', { name: 'Raleigh', country: 'United States' }],
    ['durham', { name: 'Durham', country: 'United States' }],
    ['boulder', { name: 'Boulder', country: 'United States' }],
    ['salt lake city', { name: 'Salt Lake City', country: 'United States' }],
    ['minneapolis', { name: 'Minneapolis', country: 'United States' }],
    ['pittsburgh', { name: 'Pittsburgh', country: 'United States' }],
    ['phoenix', { name: 'Phoenix', country: 'United States' }],
    ['miami', { name: 'Miami', country: 'United States' }],
    ['houston', { name: 'Houston', country: 'United States' }],
    ['detroit', { name: 'Detroit', country: 'United States' }],
    ['toronto', { name: 'Toronto', country: 'Canada' }],
    ['vancouver', { name: 'Vancouver', country: 'Canada' }],
    ['montreal', { name: 'Montreal', country: 'Canada' }],
    ['waterloo', { name: 'Waterloo', country: 'Canada' }],
    ['ottawa', { name: 'Ottawa', country: 'Canada' }],
    ['london', { name: 'London', country: 'United Kingdom' }],
    ['cambridge', { name: 'Cambridge', country: 'United Kingdom' }],
    ['manchester', { name: 'Manchester', country: 'United Kingdom' }],
    ['oxford', { name: 'Oxford', country: 'United Kingdom' }],
    ['edinburgh', { name: 'Edinburgh', country: 'United Kingdom' }],
    ['berlin', { name: 'Berlin', country: 'Germany' }],
    ['munich', { name: 'Munich', country: 'Germany' }],
    ['hamburg', { name: 'Hamburg', country: 'Germany' }],
    ['frankfurt', { name: 'Frankfurt', country: 'Germany' }],
    ['paris', { name: 'Paris', country: 'France' }],
    ['amsterdam', { name: 'Amsterdam', country: 'Netherlands' }],
    ['stockholm', { name: 'Stockholm', country: 'Sweden' }],
    ['copenhagen', { name: 'Copenhagen', country: 'Denmark' }],
    ['helsinki', { name: 'Helsinki', country: 'Finland' }],
    ['dublin', { name: 'Dublin', country: 'Ireland' }],
    ['zurich', { name: 'Zurich', country: 'Switzerland' }],
    ['barcelona', { name: 'Barcelona', country: 'Spain' }],
    ['madrid', { name: 'Madrid', country: 'Spain' }],
    ['milan', { name: 'Milan', country: 'Italy' }],
    ['warsaw', { name: 'Warsaw', country: 'Poland' }],
    ['prague', { name: 'Prague', country: 'Czechia' }],
    ['vienna', { name: 'Vienna', country: 'Austria' }],
    ['lisbon', { name: 'Lisbon', country: 'Portugal' }],
    ['tel aviv', { name: 'Tel Aviv', country: 'Israel' }],
    ['singapore', { name: 'Singapore', country: 'Singapore' }],
    ['beijing', { name: 'Beijing', country: 'China' }],
    ['shanghai', { name: 'Shanghai', country: 'China' }],
    ['shenzhen', { name: 'Shenzhen', country: 'China' }],
    ['hangzhou', { name: 'Hangzhou', country: 'China' }],
    ['tokyo', { name: 'Tokyo', country: 'Japan' }],
    ['osaka', { name: 'Osaka', country: 'Japan' }],
    ['seoul', { name: 'Seoul', country: 'South Korea' }],
    ['sydney', { name: 'Sydney', country: 'Australia' }],
    ['melbourne', { name: 'Melbourne', country: 'Australia' }],
    ['auckland', { name: 'Auckland', country: 'New Zealand' }],
    ['sao paulo', { name: 'Sao Paulo', country: 'Brazil' }],
    ['buenos aires', { name: 'Buenos Aires', country: 'Argentina' }],
    ['mexico city', { name: 'Mexico City', country: 'Mexico' }],
    ['bogota', { name: 'Bogota', country: 'Colombia' }],
    ['nairobi', { name: 'Nairobi', country: 'Kenya' }],
    ['lagos', { name: 'Lagos', country: 'Nigeria' }],
    ['cairo', { name: 'Cairo', country: 'Egypt' }],
    ['cape town', { name: 'Cape Town', country: 'South Africa' }],
    ['johannesburg', { name: 'Johannesburg', country: 'South Africa' }],
    ['dubai', { name: 'Dubai', country: 'United Arab Emirates' }],
    ['abu dhabi', { name: 'Abu Dhabi', country: 'United Arab Emirates' }],
    ['istanbul', { name: 'Istanbul', country: 'Turkey' }],
    ['moscow', { name: 'Moscow', country: 'Russia' }],
    ['kyiv', { name: 'Kyiv', country: 'Ukraine' }],
    ['hong kong', { name: 'Hong Kong', country: 'Hong Kong' }],
]);
const CITY_ALIAS_BY_KEY = new Map();
for (const [alias, canonical] of CITY_ALIASES)
    CITY_ALIAS_BY_KEY.set(normalizeKey(alias), canonical);
const KNOWN_CITY_BY_KEY = new Map();
for (const [name, entry] of KNOWN_CITIES)
    KNOWN_CITY_BY_KEY.set(normalizeKey(name), entry);
const US_STATES = [
    { code: 'AL', name: 'Alabama' },
    { code: 'AK', name: 'Alaska' },
    { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' },
    { code: 'CA', name: 'California' },
    { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' },
    { code: 'DE', name: 'Delaware' },
    { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' },
    { code: 'HI', name: 'Hawaii' },
    { code: 'ID', name: 'Idaho' },
    { code: 'IL', name: 'Illinois' },
    { code: 'IN', name: 'Indiana' },
    { code: 'IA', name: 'Iowa' },
    { code: 'KS', name: 'Kansas' },
    { code: 'KY', name: 'Kentucky' },
    { code: 'LA', name: 'Louisiana' },
    { code: 'ME', name: 'Maine' },
    { code: 'MD', name: 'Maryland' },
    { code: 'MA', name: 'Massachusetts' },
    { code: 'MI', name: 'Michigan' },
    { code: 'MN', name: 'Minnesota' },
    { code: 'MS', name: 'Mississippi' },
    { code: 'MO', name: 'Missouri' },
    { code: 'MT', name: 'Montana' },
    { code: 'NE', name: 'Nebraska' },
    { code: 'NV', name: 'Nevada' },
    { code: 'NH', name: 'New Hampshire' },
    { code: 'NJ', name: 'New Jersey' },
    { code: 'NM', name: 'New Mexico' },
    { code: 'NY', name: 'New York' },
    { code: 'NC', name: 'North Carolina' },
    { code: 'ND', name: 'North Dakota' },
    { code: 'OH', name: 'Ohio' },
    { code: 'OK', name: 'Oklahoma' },
    { code: 'OR', name: 'Oregon' },
    { code: 'PA', name: 'Pennsylvania' },
    { code: 'RI', name: 'Rhode Island' },
    { code: 'SC', name: 'South Carolina' },
    { code: 'SD', name: 'South Dakota' },
    { code: 'TN', name: 'Tennessee' },
    { code: 'TX', name: 'Texas' },
    { code: 'UT', name: 'Utah' },
    { code: 'VT', name: 'Vermont' },
    { code: 'VA', name: 'Virginia' },
    { code: 'WA', name: 'Washington' },
    { code: 'WV', name: 'West Virginia' },
    { code: 'WI', name: 'Wisconsin' },
    { code: 'WY', name: 'Wyoming' },
    { code: 'DC', name: 'District of Columbia' },
];
const US_STATE_KEYS = new Set();
for (const s of US_STATES) {
    US_STATE_KEYS.add(normalizeKey(s.code));
    US_STATE_KEYS.add(normalizeKey(s.name));
}
const INDIAN_STATES = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry',
];
const INDIAN_STATE_KEYS = new Set();
for (const s of INDIAN_STATES)
    INDIAN_STATE_KEYS.add(normalizeKey(s));
const NOISE = new Set([
    normalizeKey('Onsite'),
    normalizeKey('Remote'),
    normalizeKey('Hybrid'),
    normalizeKey('Full time'),
    normalizeKey('Part time'),
    normalizeKey('Contract'),
    normalizeKey('Intern'),
]);
const isUSState = (s) => US_STATE_KEYS.has(normalizeKey(s));
const isIndianState = (s) => INDIAN_STATE_KEYS.has(normalizeKey(s));
const isKnownCountry = (s) => COUNTRY_BY_KEY.has(normalizeKey(s));
const stripStateOrCountry = (raw) => {
    let name = raw;
    for (;;) {
        const comma = name.lastIndexOf(',');
        if (comma < 0)
            break;
        const tail = name.slice(comma + 1).trim().replace(/\.+$/, '');
        if (!tail)
            break;
        if (!isUSState(tail) && !isIndianState(tail) && !isKnownCountry(tail))
            break;
        name = name.slice(0, comma).trim();
    }
    return name;
};
const resolveCity = (raw) => {
    const key = normalizeKey(raw);
    const alias = CITY_ALIAS_BY_KEY.get(key);
    if (alias)
        return KNOWN_CITY_BY_KEY.get(normalizeKey(alias)) ?? { name: alias, country: '' };
    return KNOWN_CITY_BY_KEY.get(key) ?? null;
};
export function canonicalCountry(input) {
    const raw = (input ?? '').trim();
    if (!raw)
        return null;
    return COUNTRY_BY_KEY.get(normalizeKey(raw)) ?? raw;
}
export function canonicalCity(input) {
    const raw = (input ?? '').trim();
    if (!raw)
        return null;
    const resolved = resolveCity(stripStateOrCountry(raw));
    return resolved ? resolved.name : stripStateOrCountry(raw);
}
const countryInText = (chunk) => {
    const key = normalizeKey(chunk);
    if (key.length === 2 && AMBIGUOUS_CODE_KEYS.has(key) && /^[a-z]{2}$/.test(chunk))
        return null;
    return COUNTRY_BY_KEY.get(key) ?? null;
};
export function placeFromText(text) {
    const raw = text.trim();
    if (!raw)
        return null;
    const chunks = raw
        .split(/[,;|/()]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    let city = null;
    let cityCountry = null;
    let cityIndex = -1;
    let explicitCountry = null;
    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        if (!chunk)
            continue;
        if (NOISE.has(normalizeKey(chunk)))
            continue;
        if (city === null) {
            const resolved = resolveCity(chunk);
            if (resolved) {
                city = resolved.name;
                cityCountry = resolved.country;
                cityIndex = i;
            }
        }
        if (explicitCountry === null) {
            if (cityIndex === i - 1 && (isUSState(chunk) || isIndianState(chunk)))
                continue;
            explicitCountry = countryInText(chunk);
        }
    }
    let country = null;
    if (city !== null) {
        const next = chunks[cityIndex + 1];
        if (next) {
            const asCountry = COUNTRY_BY_KEY.get(normalizeKey(next)) ?? null;
            if (cityCountry && asCountry === cityCountry)
                country = cityCountry;
            else if (isUSState(next) && (!cityCountry || cityCountry === 'United States'))
                country = 'United States';
            else if (isIndianState(next))
                country = 'India';
        }
    }
    if (country === null)
        country = explicitCountry;
    if (country === null && city !== null)
        country = cityCountry;
    if (city === null && country === null)
        return null;
    return { city, country };
}
const LOOSE_NOISE = /\b(?:fully|100%|remote|first|friendly|hybrid|on-?site|in-?person|office|hq|hub|only|based|position|open to|work from home|wfh|in the|in)\b/gi;
export function placeFromLooseText(text) {
    const raw = (text ?? '').replace(/\bu\.s\.(?:a\.)?(?=\W|$)|\busa\b/gi, 'United States').trim();
    if (!raw)
        return null;
    const direct = placeFromText(raw);
    if (direct?.country)
        return direct;
    const clean = (part) => part.replace(LOOSE_NOISE, ' ').replace(/^[\s,:-]+|[\s,:-]+$/g, '').replace(/\s+/g, ' ').trim();
    for (const part of raw.split(/\s+-\s+|[;|/()&]|\bor\b|\band\b/i).map(clean).filter(Boolean)) {
        const place = placeFromText(part);
        if (place?.country)
            return place;
    }
    const words = clean(raw).split(' ');
    for (const n of [2, 1]) {
        if (words.length <= n)
            continue;
        const tail = words.slice(-n).join(' ');
        const country = COUNTRY_BY_KEY.get(normalizeKey(tail)) ?? null;
        if (country && (n > 1 || tail.length > 2))
            return { city: null, country };
        if ((tail.length > 2 || (/^[A-Z]{2}$/.test(tail) && tail !== 'IN')) && isUSState(tail))
            return { city: null, country: 'United States' };
    }
    const chunks = raw.split(/[,;|/()]+|\s+-\s+/).map(clean).filter(Boolean);
    if (chunks.some((c, i) => (c.length > 2 && isUSState(c)) || (i > 0 && /^[A-Z]{2}$/.test(c) && c !== 'IN' && isUSState(c)))) {
        return { city: null, country: 'United States' };
    }
    return direct;
}
const NORTH_AMERICA = ['US', 'CA', 'MX'];
const LATAM = ['MX', 'GT', 'BZ', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'HT', 'JM', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'BR', 'PY', 'UY', 'AR', 'CL', 'GY', 'SR'];
const EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
const EUROPE = [...EU, 'GB', 'CH', 'NO', 'IS', 'LI', 'RS', 'BA', 'ME', 'MK', 'AL', 'UA', 'MD', 'BY', 'XK', 'AD', 'MC', 'SM'];
const MIDDLE_EAST = ['AE', 'SA', 'QA', 'KW', 'BH', 'OM', 'IL', 'JO', 'LB', 'TR', 'EG', 'IQ', 'IR', 'YE', 'SY', 'PS'];
const AFRICA = ['ZA', 'NG', 'KE', 'EG', 'MA', 'GH', 'ET', 'TZ', 'UG', 'RW', 'TN', 'DZ', 'SN', 'CI', 'CM', 'ZM', 'ZW', 'BW', 'NA', 'MU', 'AO', 'MZ', 'LY', 'SD'];
const APAC = ['IN', 'CN', 'JP', 'KR', 'SG', 'MY', 'ID', 'TH', 'VN', 'PH', 'AU', 'NZ', 'HK', 'TW', 'PK', 'BD', 'LK', 'NP', 'MM', 'KH', 'LA', 'MN', 'MV', 'BT', 'BN'];
const REGIONS = [
    [/\bnorth america\b/i, NORTH_AMERICA],
    [/\b(?:latam|latin america|south america|central america)\b/i, LATAM],
    [/\b(?<!north |south |central |latin )(?:americas?|amer)\b/i, [...NORTH_AMERICA, ...LATAM]],
    [/\b(?:european union|eu)\b/i, EU],
    [/\beea\b/i, [...EU, 'IS', 'NO', 'LI']],
    [/\beurope\b/i, EUROPE],
    [/\bemea\b/i, [...EUROPE, ...MIDDLE_EAST, ...AFRICA]],
    [/\b(?:middle east|mena|gcc)\b/i, [...MIDDLE_EAST, 'MA', 'DZ', 'TN', 'LY']],
    [/\bafrica\b/i, AFRICA],
    [/\b(?:apac|apj|asia[- ]?pacific|asia|south asia|southeast asia)\b/i, APAC],
    [/\b(?:anz|oceania)\b/i, ['AU', 'NZ']],
    [/\bnordics?\b/i, ['DK', 'SE', 'NO', 'FI', 'IS']],
    [/\bdach\b/i, ['DE', 'AT', 'CH']],
    [/\bbenelux\b/i, ['BE', 'NL', 'LU']],
];
const ISO2_BY_NAME = new Map(COUNTRY_TABLE.map((c) => [c.name, c.iso2]));
export function regionsInclude(text, countries) {
    const t = text ?? '';
    if (!t || /\b(?:world ?wide|global(?:ly)?|anywhere|international)\b/i.test(t))
        return null;
    const found = REGIONS.filter(([re]) => re.test(t));
    if (found.length === 0)
        return null;
    const codes = countries.map((c) => ISO2_BY_NAME.get(c)).filter((c) => Boolean(c));
    return found.some(([, set]) => codes.some((code) => set.includes(code)));
}
export function countryForCity(city) {
    if (!city)
        return null;
    return KNOWN_CITIES.get(city.toLowerCase())?.country ?? null;
}
export function countryForms(input) {
    const canonical = canonicalCountry(input);
    if (!canonical) {
        const raw = (input ?? '').trim();
        return raw ? [raw] : [];
    }
    const entry = COUNTRY_TABLE.find((c) => c.name === canonical);
    return entry ? [...new Set([canonical, entry.iso2, entry.iso3])] : [canonical];
}
export function canonicalPlace(place) {
    let city = canonicalCity(place.city);
    let country = canonicalCountry(place.country);
    const cityAsCountry = city ? COUNTRY_BY_KEY.get(normalizeKey(city)) : undefined;
    if (city && cityAsCountry && !resolveCity(city)) {
        city = null;
        country = country ?? cityAsCountry;
    }
    if (city && !country)
        country = countryForCity(city);
    return { city, country };
}
export function canonicalLocations(json) {
    const raw = json ?? '[]';
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        return raw;
    }
    if (!Array.isArray(parsed))
        return raw;
    return JSON.stringify(parsed.map((p) => {
        if (!p || typeof p !== 'object')
            return p;
        const rec = p;
        const { city, country } = canonicalPlace({ city: typeof rec.city === 'string' ? rec.city : null, country: typeof rec.country === 'string' ? rec.country : null });
        return { ...rec, city, country };
    }));
}
const titleCase = (s) => s.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
export function placeAliases() {
    const countryNames = new Set(COUNTRY_TABLE.map((c) => c.name));
    const cityNames = new Set([...KNOWN_CITIES.values()].map((c) => c.name));
    const isCanonicalName = (s) => countryNames.has(s) || cityNames.has(s);
    const seen = new Set();
    const out = [];
    for (const c of COUNTRY_TABLE) {
        for (const alias of [c.iso2, c.iso3, ...c.aliases]) {
            if (alias === c.name || isCanonicalName(alias))
                continue;
            const key = `country\u0000${alias}`;
            if (seen.has(key))
                continue;
            seen.add(key);
            out.push({ kind: 'country', alias, canonical: c.name });
        }
    }
    for (const [key, canonical] of CITY_ALIASES) {
        const alias = titleCase(key);
        if (isCanonicalName(alias))
            continue;
        const k = `city\u0000${alias}`;
        if (seen.has(k))
            continue;
        seen.add(k);
        out.push({ kind: 'city', alias, canonical });
    }
    return out;
}
