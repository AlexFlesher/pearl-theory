--
-- PostgreSQL database dump
--

\restrict PKfj0yxLr7yVwIQsuLBHPM6izoHTkzjRKO3WyMjB2g8HzRdL5XiyAC8ss2OpZdR

-- Dumped from database version 17.9
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: ingredient; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (26, 'Oolong Tea', 49605.94, 5000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (12, 'Wintermelon Syrup', 9668.12, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (1, 'Black Tea', 39128.12, 5000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (5, 'Honey', 7888.65, 800.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (30, 'Ice Cream', 100.00, 20.00, 'scoops');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (14, 'Ice', 92574.00, 10000.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (15, 'Cups', 4922.00, 500.00, 'count');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (16, 'Lids', 4923.00, 500.00, 'count');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (11, 'Strawberry Syrup', 9664.77, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (6, 'Coffee', 9736.87, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (3, 'Milk', 25317.61, 3000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (13, 'Sugar', 19088.75, 2000.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (4, 'Tapioca Pearls', 13588.54, 1500.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (17, 'Straws', 4922.00, 500.00, 'count');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (31, 'Water', 99350.00, 10000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (32, 'Lemon Syrup', 9975.00, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (10, 'Passion Fruit Syrup', 9852.19, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (24, 'Peach Syrup', 9934.06, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (18, 'Napkins', 9990.00, 1000.00, 'count');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (25, 'Lychee Syrup', 9559.06, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (27, 'Brown Sugar Syrup', 9785.15, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (28, 'Hokkaido Milk Powder', 9885.00, 1000.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (29, 'Thai Tea', 49437.50, 5000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (19, 'Bags', 1989.00, 200.00, 'count');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (9, 'Mango Syrup', 9752.81, 1000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (33, 'Chocolate Powder', 10000.00, 1000.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (34, 'Soft Drink', 20000.00, 2000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (7, 'Taro Powder', 9710.00, 1000.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (2, 'Green Tea', 42512.36, 5000.00, 'mL');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (8, 'Matcha Powder', 7930.62, 800.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (23, 'Aloe Vera', 7996.50, 800.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (20, 'Lychee Jelly', 7850.16, 800.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (22, 'Mini Pearls', 7904.66, 800.00, 'g');
INSERT INTO public.ingredient (ingredientid, ingredientname, quantityavailable, reorderamount, unitofmeasure) VALUES (21, 'Pudding', 7994.37, 800.00, 'g');


--
-- Data for Name: menuitem; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (1, 'Classic Pearl Milk Tea', 5.80, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (2, 'Honey Pearl Milk Tea', 6.00, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (3, 'Coffee Milk Tea', 6.25, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (4, 'Hokkaido Pearl Milk Tea', 6.25, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (5, 'Thai Pearl Milk Tea', 6.25, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (6, 'Taro Pearl Milk Tea', 6.25, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (7, 'Mango Green Milk Tea', 6.50, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (8, 'Matcha Ice Blended', 6.50, 'Ice Blended', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (9, 'Strawberry Ice Blended', 6.25, 'Ice Blended', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (10, 'Mango Ice Blended', 6.25, 'Ice Blended', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (12, 'Classic Green Tea', 5.20, 'Brewed Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (13, 'Wintermelon Tea', 5.80, 'Fruit Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (14, 'Passion Fruit Green Tea', 6.25, 'Fruit Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (15, 'Mango Green Tea', 6.25, 'Fruit Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (16, 'Strawberry Green Tea', 6.25, 'Fruit Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (17, 'Peach Green Tea', 6.25, 'Fruit Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (19, 'Oolong Milk Tea', 5.80, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (20, 'Brown Sugar Milk Tea', 6.50, 'Milk Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (11, 'Classic Black Tea', 5.20, 'Brewed Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (23, 'Santa''s Strawberry Matcha', 8.49, 'Seasonal', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (24, 'Wintermelon Snowfall', 7.99, 'Seasonal', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (26, 'Water', 0.01, 'Other', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (27, 'Lemonade', 3.25, 'Other', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (28, 'Chocolate Milk', 3.75, 'Other', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (29, 'Soft Drink', 2.50, 'Other', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (32, 'Classic Oolong Tea', 5.20, 'Brewed Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (33, 'Classic Thai Tea', 5.20, 'Brewed Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (34, 'Honey Green Tea', 5.50, 'Brewed Tea', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (18, 'Lychee Green Tea', 6.25, 'Fruit Tea', false);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (22, 'Golden Christmas Milk Tea', 9.99, 'Seasonal', true);
INSERT INTO public.menuitem (itemid, itemname, price, category, availabilitystatus) VALUES (25, 'Bamboo Charcoal Milk Tea', 8.49, 'Milk Tea', true);


--
-- Data for Name: menuitemingredient; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 1, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 4, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (1, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 1, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 4, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 5, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (2, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 1, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 6, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (3, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 1, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 28, 40.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 4, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (4, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 29, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 4, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (5, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 1, 250.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 4, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 7, 40.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (6, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 2, 250.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 9, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (7, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 3, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 8, 10.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 14, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (8, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 3, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 11, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 14, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (9, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 3, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 9, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 14, 200.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (10, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 19, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 1, 150.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 27, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 28, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 5, 10.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 2, 350.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (12, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (13, 12, 60.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (13, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (13, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (13, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (13, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 10, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (14, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 9, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (15, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 11, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (16, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 24, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (17, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 18, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (22, 4, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 26, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (19, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 1, 250.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 27, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (20, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 1, 350.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (11, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 25, 50.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (18, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (25, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 19, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 2, 150.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 8, 10.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 22, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 18, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 11, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (23, 13, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 19, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 1, 150.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 5, 10.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 20, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 3, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 18, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (24, 12, 30.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (26, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (26, 31, 350.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (26, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 31, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 32, 25.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 13, 15.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (27, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 3, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 33, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (28, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (29, 34, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (29, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (29, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (29, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (29, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 13, 15.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 26, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 13, 15.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 29, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 5, 20.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 2, 300.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 14, 100.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 15, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 16, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (32, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (33, 17, 1.00);
INSERT INTO public.menuitemingredient (itemid, ingredientid, amountrequired) VALUES (34, 17, 1.00);


--
-- PostgreSQL database dump complete
--

\unrestrict PKfj0yxLr7yVwIQsuLBHPM6izoHTkzjRKO3WyMjB2g8HzRdL5XiyAC8ss2OpZdR

