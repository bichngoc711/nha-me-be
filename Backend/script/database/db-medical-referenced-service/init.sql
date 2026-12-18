DO $$ BEGIN
    CREATE TYPE "Gender" AS ENUM('male', 'female');
    EXCEPTION WHEN duplicate_object THEN NULL;  -- ignore the error
    END $$;

CREATE TABLE IF NOT EXISTS "who_growth_reference" (
    "ID" BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "monthOld" int, 
    "gender" "Gender", 
    "standardWeight" DOUBLE PRECISION, 
    "weight_1SD" DOUBLE PRECISION, 
    "weight_2SD" DOUBLE PRECISION, 
    "weight_3SD" DOUBLE PRECISION, 
    "weight_minus1SD" DOUBLE PRECISION, 
    "weight_minus2SD" DOUBLE PRECISION, 
    "weight_minus3SD" DOUBLE PRECISION, 
    "standardHeight" DOUBLE PRECISION, 
    "height_1SD" DOUBLE PRECISION, 
    "height_2SD" DOUBLE PRECISION, 
    "height_3SD" DOUBLE PRECISION, 
    "height_minus1SD" DOUBLE PRECISION, 
    "height_minus2SD" DOUBLE PRECISION, 
    "height_minus3SD" DOUBLE PRECISION,
    UNIQUE("monthOld", "gender")
);

CREATE TABLE IF NOT EXISTS "viet_nam_moh_recommended_vaccine" (
    "ID" BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "vaccineName" varchar(100), 
    "purpose" varchar(100)
);

CREATE TABLE IF NOT EXISTS "viet_nam_moh_recommended_injection" (
    "ID" BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "injectionName" varchar(100), 
    "sequentialNumber" int null, 
    "recommendedMonthOldBegin" int, 
    "recommededMonthOldEnd" int, 
    "recommendedVaccineID" bigint REFERENCES "viet_nam_moh_recommended_vaccine" ("ID"),
    UNIQUE("sequentialNumber", "recommendedVaccineID")
);

INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (1,0,'male',3.3,3.9,4.4,5.0,2.9,2.5,2.1,49.9,51.8,53.7,55.6,48.0,46.1,44.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (2,1,'male',4.5,5.1,5.8,6.6,3.9,3.4,2.9,54.7,56.7,58.6,60.6,52.8,50.8,48.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (3,2,'male',5.6,6.3,7.1,8.0,4.9,4.3,3.8,58.4,60.4,62.4,64.4,56.4,54.4,52.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (4,3,'male',6.4,7.2,8.0,9.0,5.7,5.0,4.4,61.4,63.5,65.5,67.6,59.4,57.3,55.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (5,4,'male',7.0,7.8,8.7,9.7,6.2,5.6,4.9,63.9,66.0,68.0,70.1,61.8,59.7,57.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (6,5,'male',7.5,8.4,9.3,10.4,6.7,6.0,5.3,65.9,68.0,70.1,72.2,63.8,61.7,59.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (7,6,'male',7.9,8.8,9.8,10.9,7.1,6.4,5.7,67.6,69.8,71.9,74.0,65.5,63.3,61.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (8,7,'male',8.3,9.2,10.3,11.4,7.4,6.7,5.9,69.2,71.3,73.5,75.7,67.0,64.8,62.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (9,8,'male',8.6,9.6,10.7,11.9,7.7,6.9,6.2,70.6,72.8,75.0,77.2,68.4,66.2,64.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (10,9,'male',8.9,9.9,11.0,12.3,8.0,7.1,6.4,72.0,74.2,76.5,78.7,69.7,67.5,65.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (11,10,'male',9.2,10.2,11.4,12.7,8.2,7.4,6.6,73.3,75.6,77.9,80.1,71.0,68.7,66.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (12,11,'male',9.4,10.5,11.7,13.0,8.4,7.6,6.8,74.5,76.9,79.2,81.5,72.2,69.9,67.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (13,12,'male',9.6,10.8,12.0,13.3,8.6,7.7,6.9,75.7,78.1,80.5,82.9,73.4,71.0,68.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (14,13,'male',9.9,11.0,12.3,13.7,8.8,7.9,7.1,76.9,79.3,81.8,84.2,74.5,72.1,69.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (15,14,'male',10.1,11.3,12.6,14.0,9.0,8.1,7.2,78.0,80.5,83.0,85.5,75.6,73.1,70.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (16,15,'male',10.3,11.5,12.8,14.3,9.2,8.3,7.4,79.1,81.7,84.2,86.7,76.6,74.1,71.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (17,16,'male',10.5,11.7,13.1,14.6,9.4,8.4,7.5,80.2,82.8,85.4,88.0,77.6,75.0,72.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (18,17,'male',10.7,12.0,13.4,14.9,9.6,8.6,7.7,81.2,83.9,86.5,89.2,78.6,76.0,73.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (19,18,'male',10.9,12.2,13.7,15.3,9.8,8.8,7.8,82.3,85.0,87.7,90.4,79.6,76.9,74.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (20,19,'male',11.1,12.5,13.9,15.6,10.0,8.9,8.0,83.2,86.0,88.8,91.5,80.5,77.7,75.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (21,20,'male',11.3,12.7,14.2,15.9,10.1,9.1,8.1,84.2,87.0,89.8,92.6,81.4,78.6,75.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (22,21,'male',11.5,12.9,14.5,16.2,10.3,9.2,8.2,85.1,88.0,90.9,93.8,82.3,79.4,76.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (23,22,'male',11.8,13.2,14.7,16.5,10.5,9.4,8.4,86.0,89.0,91.9,94.9,83.1,80.2,77.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (24,23,'male',12.0,13.4,15.0,16.8,10.7,9.5,8.5,86.9,89.9,92.9,95.9,83.9,81.0,78.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (25,24,'male',12.2,13.6,15.3,17.1,10.8,9.7,8.6,87.1,90.2,93.2,96.3,84.1,81.0,78.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (26,25,'male',12.4,13.9,15.5,17.5,11.0,9.8,8.8,88.0,91.1,94.2,97.3,84.9,81.7,78.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (27,26,'male',12.5,14.1,15.8,17.8,11.2,10.0,8.9,88.8,92.0,95.2,98.3,85.6,82.5,79.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (28,27,'male',12.7,14.3,16.1,18.1,11.3,10.1,9.0,89.6,92.9,96.1,99.3,86.4,83.1,79.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (29,28,'male',12.9,14.5,16.3,18.4,11.5,10.2,9.1,90.4,93.7,97.0,100.3,87.1,83.8,80.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (30,29,'male',13.1,14.8,16.6,18.7,11.7,10.4,9.2,91.2,94.5,97.9,101.2,87.8,84.5,81.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (31,30,'male',13.3,15.0,16.9,19.0,11.8,10.5,9.4,91.9,95.3,98.7,102.1,88.5,85.1,81.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (32,31,'male',13.5,15.2,17.1,19.3,12.0,10.7,9.5,92.7,96.1,99.6,103.0,89.2,85.7,82.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (33,32,'male',13.7,15.4,17.4,19.6,12.1,10.8,9.6,93.4,96.9,100.4,103.9,89.9,86.4,82.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (34,33,'male',13.8,15.6,17.6,19.9,12.3,10.9,9.7,94.1,97.6,101.2,104.8,90.5,86.9,83.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (35,34,'male',14.0,15.8,17.8,20.2,12.4,11.0,9.8,94.8,98.4,102.0,105.6,91.1,87.5,83.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (36,35,'male',14.2,16.0,18.1,20.4,12.6,11.2,9.9,95.4,99.1,102.7,106.4,91.8,88.1,84.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (37,36,'male',14.3,16.2,18.3,20.7,12.7,11.3,10.0,96.1,99.8,103.5,107.2,92.4,88.7,85.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (38,37,'male',14.5,16.4,18.6,21.0,12.9,11.4,10.1,96.7,100.5,104.2,108.0,93.0,89.2,85.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (39,38,'male',14.7,16.6,18.8,21.3,13.0,11.5,10.2,97.4,101.2,105.0,108.8,93.6,89.8,86.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (40,39,'male',14.8,16.8,19.0,21.6,13.1,11.6,10.3,98.0,101.8,105.7,109.5,94.2,90.3,86.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (41,40,'male',15.0,17.0,19.3,21.9,13.3,11.8,10.4,98.6,102.5,106.4,110.3,94.7,90.9,87.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (42,41,'male',15.2,17.2,19.5,22.1,13.4,11.9,10.5,99.2,103.2,107.1,111.0,95.3,91.4,87.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (43,42,'male',15.3,17.4,19.7,22.4,13.6,12.0,10.6,99.9,103.8,107.8,111.7,95.9,91.9,88.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (44,43,'male',15.5,17.6,20.0,22.7,13.7,12.1,10.7,100.4,104.5,108.5,112.5,96.4,92.4,88.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (45,44,'male',15.7,17.8,20.2,23.0,13.8,12.2,10.8,101.0,105.1,109.1,113.2,97.0,93.0,88.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (46,45,'male',15.8,18.0,20.5,23.3,14.0,12.4,10.9,101.6,105.7,109.8,113.9,97.5,93.5,89.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (47,46,'male',16.0,18.2,20.7,23.6,14.1,12.5,11.0,102.2,106.3,110.4,114.6,98.1,94.0,89.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (48,47,'male',16.2,18.4,20.9,23.9,14.3,12.6,11.1,102.8,106.9,111.1,115.2,98.6,94.4,90.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (49,48,'male',16.3,18.6,21.2,24.2,14.4,12.7,11.2,103.3,107.5,111.7,115.9,99.1,94.9,90.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (50,49,'male',16.5,18.8,21.4,24.5,14.5,12.8,11.3,103.9,108.1,112.4,116.6,99.7,95.4,91.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (51,50,'male',16.7,19.0,21.7,24.8,14.7,12.9,11.4,104.4,108.7,113.0,117.3,100.2,95.9,91.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (52,51,'male',16.8,19.2,21.9,25.1,14.8,13.1,11.5,105.0,109.3,113.6,117.9,100.7,96.4,92.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (53,52,'male',17.0,19.4,22.2,25.4,15.0,13.2,11.6,105.6,109.9,114.2,118.6,101.2,96.9,92.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (54,53,'male',17.2,19.6,22.4,25.7,15.1,13.3,11.7,106.1,110.5,114.9,119.2,101.7,97.4,93.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (55,54,'male',17.3,19.8,22.7,26.0,15.2,13.4,11.8,106.7,111.1,115.5,119.9,102.3,97.8,93.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (56,55,'male',17.5,20.0,22.9,26.3,15.4,13.5,11.9,107.2,111.7,116.1,120.6,102.8,98.3,93.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (57,56,'male',17.7,20.2,23.2,26.6,15.5,13.6,12.0,107.8,112.3,116.7,121.2,103.3,98.8,94.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (58,57,'male',17.8,20.4,23.4,26.9,15.6,13.7,12.1,108.3,112.8,117.4,121.9,103.8,99.3,94.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (59,58,'male',18.0,20.6,23.7,27.2,15.8,13.8,12.2,108.9,113.4,118.0,122.6,104.3,99.7,95.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (60,59,'male',18.2,20.8,23.9,27.6,15.9,14.0,12.3,109.4,114.0,118.6,123.2,104.8,100.2,95.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (61,60,'male',18.3,21.0,24.2,27.9,16.0,14.1,12.4,110.0,114.6,119.2,123.9,105.3,100.7,96.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (62,0,'female',3.2,3.7,4.2,4.8,2.8,2.4,2.0,49.1,51.0,52.9,54.7,47.3,45.4,43.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (63,1,'female',4.2,4.8,5.5,6.2,3.6,3.2,2.7,53.7,55.6,57.6,59.5,51.7,49.8,47.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (64,2,'female',5.1,5.8,6.6,7.5,4.5,3.9,3.4,57.1,59.1,61.1,63.2,55.0,53.0,51.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (65,3,'female',5.8,6.6,7.5,8.5,5.2,4.5,4.0,59.8,61.9,64.0,66.1,57.7,55.6,53.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (66,4,'female',6.4,7.3,8.2,9.3,5.7,5.0,4.4,62.1,64.3,66.4,68.6,59.9,57.8,55.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (67,5,'female',6.9,7.8,8.8,10.0,6.1,5.4,4.8,64.0,66.2,68.5,70.7,61.8,59.6,57.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (68,6,'female',7.3,8.2,9.3,10.6,6.5,5.7,5.1,65.7,68.0,70.3,72.5,63.5,61.2,58.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (69,7,'female',7.6,8.6,9.8,11.1,6.8,6.0,5.3,67.3,69.6,71.9,74.2,65.0,62.7,60.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (70,8,'female',7.9,9.0,10.2,11.6,7.0,6.3,5.6,68.7,71.1,73.5,75.8,66.4,64.0,61.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (71,9,'female',8.2,9.3,10.5,12.0,7.3,6.5,5.8,70.1,72.6,75.0,77.4,67.7,65.3,62.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (72,10,'female',8.5,9.6,10.9,12.4,7.5,6.7,5.9,71.5,73.9,76.4,78.9,69.0,66.5,64.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (73,11,'female',8.7,9.9,11.2,12.8,7.7,6.9,6.1,72.8,75.3,77.8,80.3,70.3,67.7,65.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (74,12,'female',8.9,10.1,11.5,13.1,7.9,7.0,6.3,74.0,76.6,79.2,81.7,71.4,68.9,66.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (75,13,'female',9.2,10.4,11.8,13.5,8.1,7.2,6.4,75.2,77.8,80.5,83.1,72.6,70.0,67.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (76,14,'female',9.4,10.6,12.1,13.8,8.3,7.4,6.6,76.4,79.1,81.7,84.4,73.7,71.0,68.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (77,15,'female',9.6,10.9,12.4,14.1,8.5,7.6,6.7,77.5,80.2,83.0,85.7,74.8,72.0,69.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (78,16,'female',9.8,11.1,12.6,14.5,8.7,7.7,6.9,78.6,81.4,84.2,87.0,75.8,73.0,70.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (79,17,'female',10.0,11.4,12.9,14.8,8.9,7.9,7.0,79.7,82.5,85.4,88.2,76.8,74.0,71.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (80,18,'female',10.2,11.6,13.2,15.1,9.1,8.1,7.2,80.7,83.6,86.5,89.4,77.8,74.9,72.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (81,19,'female',10.4,11.8,13.5,15.4,9.2,8.2,7.3,81.7,84.7,87.6,90.6,78.8,75.8,72.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (82,20,'female',10.6,12.1,13.7,15.7,9.4,8.4,7.5,82.7,85.7,88.7,91.7,79.7,76.7,73.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (83,21,'female',10.9,12.3,14.0,16.0,9.6,8.6,7.6,83.7,86.7,89.8,92.9,80.6,77.5,74.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (84,22,'female',11.1,12.5,14.3,16.4,9.8,8.7,7.8,84.6,87.7,90.8,94.0,81.5,78.4,75.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (85,23,'female',11.3,12.8,14.6,16.7,10.0,8.9,7.9,85.5,88.7,91.9,95.0,82.3,79.2,76.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (86,24,'female',11.5,13.0,14.8,17.0,10.2,9.0,8.1,85.7,88.9,92.2,95.4,82.5,79.3,76.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (87,25,'female',11.7,13.3,15.1,17.3,10.3,9.2,8.2,86.6,89.9,93.1,96.4,83.3,80.0,76.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (88,26,'female',11.9,13.5,15.4,17.7,10.5,9.4,8.4,87.4,90.8,94.1,97.4,84.1,80.8,77.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (89,27,'female',12.1,13.7,15.7,18.0,10.7,9.5,8.5,88.3,91.7,95.0,98.4,84.9,81.5,78.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (90,28,'female',12.3,14.0,16.0,18.3,10.9,9.7,8.6,89.1,92.5,96.0,99.4,85.7,82.2,78.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (91,29,'female',12.5,14.2,16.2,18.7,11.1,9.8,8.8,89.9,93.4,96.9,100.3,86.4,82.9,79.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (92,30,'female',12.7,14.4,16.5,19.0,11.2,10.0,8.9,90.7,94.2,97.7,101.3,87.1,83.6,80.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (93,31,'female',12.9,14.7,16.8,19.3,11.4,10.1,9.0,91.4,95.0,98.6,102.2,87.9,84.3,80.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (94,32,'female',13.1,14.9,17.1,19.6,11.6,10.3,9.1,92.2,95.8,99.4,103.1,88.6,84.9,81.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (95,33,'female',13.3,15.1,17.3,20.0,11.7,10.4,9.3,92.9,96.6,100.3,103.9,89.3,85.6,81.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (96,34,'female',13.5,15.4,17.6,20.3,11.9,10.5,9.4,93.6,97.4,101.1,104.8,89.9,86.2,82.5) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (97,35,'female',13.7,15.6,17.9,20.6,12.0,10.7,9.5,94.4,98.1,101.9,105.6,90.6,86.8,83.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (98,36,'female',13.9,15.8,18.1,20.9,12.2,10.8,9.6,95.1,98.9,102.7,106.5,91.2,87.4,83.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (99,37,'female',14.0,16.0,18.4,21.3,12.4,10.9,9.7,95.7,99.6,103.4,107.3,91.9,88.0,84.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (100,38,'female',14.2,16.3,18.7,21.6,12.5,11.1,9.8,96.4,100.3,104.2,108.1,92.5,88.6,84.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (101,39,'female',14.4,16.5,19.0,22.0,12.7,11.2,9.9,97.1,101.0,105.0,108.9,93.1,89.2,85.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (102,40,'female',14.6,16.7,19.2,22.3,12.8,11.3,10.1,97.7,101.7,105.7,109.7,93.8,89.8,85.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (103,41,'female',14.8,16.9,19.5,22.7,13.0,11.5,10.2,98.4,102.4,106.4,110.5,94.4,90.4,86.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (104,42,'female',15.0,17.2,19.8,23.0,13.1,11.6,10.3,99.0,103.1,107.2,111.2,95.0,90.9,86.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (105,43,'female',15.2,17.4,20.1,23.4,13.3,11.7,10.4,99.7,103.8,107.9,112.0,95.6,91.5,87.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (106,44,'female',15.3,17.6,20.4,23.7,13.4,11.8,10.5,100.3,104.5,108.6,112.7,96.2,92.0,87.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (107,45,'female',15.5,17.8,20.7,24.1,13.6,12.0,10.6,100.9,105.1,109.3,113.5,96.7,92.5,88.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (108,46,'female',15.7,18.1,20.9,24.5,13.7,12.1,10.7,101.5,105.8,110.0,114.2,97.3,93.1,88.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (109,47,'female',15.9,18.3,21.2,24.8,13.9,12.2,10.8,102.1,106.4,110.7,114.9,97.9,93.6,89.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (110,48,'female',16.1,18.5,21.5,25.2,14.0,12.3,10.9,102.7,107.0,111.3,115.7,98.4,94.1,89.8) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (111,49,'female',16.3,18.8,21.8,25.5,14.2,12.4,11.0,103.3,107.7,112.0,116.4,99.0,94.6,90.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (112,50,'female',16.4,19.0,22.1,25.9,14.3,12.6,11.1,103.9,108.3,112.7,117.1,99.5,95.1,90.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (13,51,'female',16.6,19.2,22.4,26.3,14.5,12.7,11.2,104.5,108.9,113.3,117.7,100.1,95.6,91.2) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (114,52,'female',16.8,19.4,22.6,26.6,14.6,12.8,11.3,105.0,109.5,114.0,118.4,100.6,96.1,91.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (115,53,'female',17.0,19.7,22.9,27.0,14.8,12.9,11.4,105.6,110.1,114.6,119.1,101.1,96.6,92.1) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (116,54,'female',17.2,19.9,23.2,27.4,14.9,13.0,11.5,106.2,110.7,115.2,119.8,101.6,97.1,92.6) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (117,55,'female',17.3,20.1,23.5,27.7,15.1,13.2,11.6,106.7,111.3,115.9,120.4,102.2,97.6,93.0) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (118,56,'female',17.5,20.3,23.8,28.1,15.2,13.3,11.7,107.3,111.9,116.5,121.1,102.7,98.1,93.4) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (119,57,'female',17.7,20.6,24.1,28.5,15.3,13.4,11.8,107.8,112.5,117.1,121.8,103.2,98.5,93.9) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (120,58,'female',17.9,20.8,24.4,28.8,15.5,13.5,11.9,108.4,113.0,117.7,122.4,103.7,99.0,94.3) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (121,59,'female',18.0,21.0,24.6,29.2,15.6,13.6,12.0,108.9,113.6,118.3,123.1,104.2,99.5,94.7) ON CONFLICT DO NOTHING;
INSERT INTO public."who_growth_reference" 
("ID", "monthOld", "gender", "standardWeight", "weight_1SD", "weight_2SD", "weight_3SD", "weight_minus1SD", "weight_minus2SD", "weight_minus3SD", "standardHeight", "height_1SD", "height_2SD", "height_3SD", "height_minus1SD", "height_minus2SD", "height_minus3SD") 
OVERRIDING SYSTEM VALUE VALUES (122,60,'female',18.2,21.2,24.9,29.5,15.8,13.7,12.1,109.4,114.2,118.9,123.7,104.7,99.9,95.2) ON CONFLICT DO NOTHING;



INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (1,'Viêm gan B sơ sinh','Phòng viêm gan') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (2,'BCG (Lao)','Phòng bệnh lao') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (3,'5 trong 1','BH, ho gà, UV, VGB, Hib') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (4,'Bại liệt uống','Phòng bệnh bại liệt') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (5,'Bại liệt tiêm','Phòng bệnh bại liệt') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (6,'Rota','Phòng tiêu chảy do Rota') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (7,'Phế cầu','Phòng bệnh do phế cầu') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (8,'Sởi','Phòng bệnh sởi') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (9,'Viêm não Nhật Bản','Phòng viêm não Nhật Bản') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (10,'DPT','BH, ho gà, UV (nhắc lúc 18T)') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (11,'Sởi','Phòng sởi và rubella') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (12,'DTaP-IPV (4 trong 1)','BH, ho gà, UV, BL (4–6 tuổi)') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (13,'Bexsero (MenB)','Phòng não mô cầu nhóm B') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (14,'VA-Mengoc-BC (MenBC)','Phòng não mô cầu nhóm B, C') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (15,'Cúm mùa','Phòng cúm mùa') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (16,'MMR','Phòng sởi, quai bị, rubella') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (17,'Thủy đậu','Phòng thủy đậu') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (18,'Viêm gan A','Phòng viêm gan A') ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_vaccine" 
("ID","vaccineName", "purpose") 
OVERRIDING SYSTEM VALUE VALUES (19,'Thương hàn','Phòng thương hàn') ON CONFLICT DO NOTHING;



INSERT INTO public."viet_nam_moh_recommended_injection"
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm gan B sơ sinh',null,0,1,1) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('BCG (Lao)',null,0,1,2) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('5 trong 1',1,2,2,3) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('5 trong 1',2,3,3,3) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('5 trong 1',3,4,4,3) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bại liệt uống - lần 1',1,2,2,4) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bại liệt uống - Lần 2',2,3,3,4) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bại liệt uống - Lần 3',3,4,4,4) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bại liệt tiêm - Mũi 1',1,5,5,5) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bại liệt tiêm - Mũi 2',2,9,9,5) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Rota - Lần 1',1,2,2,6) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Rota - Lần 2',2,3,3,6) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Phế cầu - Mũi 1',1,2,2,7) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Phế cầu - Mũi 2',2,4,4,7) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Phế cầu - Mũi nhắc lại',3,12,12,7) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Sởi - Mũi 1',1,9,9,8) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Sởi - Mũi 2',2,9,9,8) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm não Nhật Bản - Mũi 1',1,12,12,9) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm não Nhật Bản - Mũi 2',2,12,12,9) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm não Nhật Bản - Mũi 3',3,24,24,9) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('DPT',null,18,18,10) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Sởi - Rubella (MR) - Nhắc lại',null,18,18,11) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('DTaP-IPV (4 trong 1) - Nhắc lại',null,48,72,12) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bexsero (MenB) - Mũi 1',1,2,5,13) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bexsero (MenB) - Mũi 2',2,4,7,13) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Bexsero (MenB) - Mũi nhắc lại',3,12,15,13) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('VA-Mengoc-BC (MenBC) - Mũi 1',1,6,60,14) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('VA-Mengoc-BC (MenBC) - Mũi 2',2,7,60,14) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Cúm mùa - Mũi 1',1,6,60,15) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Cúm mùa - Mũi 2',2,7,60,15) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('MMR - Mũi 1',1,12,15,16) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('MMR - Mũi 2',2,48,72,16) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Thủy đậu - Mũi 1',1,12,15,17) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Thủy đậu - Mũi 2',2,15,72,17) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm gan A - Mũi 1',1,12,24,18) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Viêm gan A - Mũi 2',2,18,36,18) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Thương hàn - 1 liều',1,24,60,19) ON CONFLICT DO NOTHING;

INSERT INTO public."viet_nam_moh_recommended_injection" 
("injectionName", "sequentialNumber", "recommendedMonthOldBegin", "recommededMonthOldEnd", "recommendedVaccineID")
OVERRIDING SYSTEM VALUE VALUES ('Thương hàn - nhắc lại',2,60,60,19) ON CONFLICT DO NOTHING;