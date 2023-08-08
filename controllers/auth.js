import { createError } from '../error.js';
import User from '../model/Users.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

//SIGNUP
export const signup = async (req, res, next) => {
  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(req.body.password, salt);
    const newUser = new User({ ...req.body, password: hash });

    await newUser.save();
    res.status(200).send('user has been created!');
  } catch (err) {
    next(err);
  }
};

//SIGNIN
export const signin = async (req, res, next) => {
  try {
    const user = await User.findOne({ name: req.body.name });
    const isCorrect = await bcrypt.compare(req.body.password, user.password);

    if (!user) return next(createError(404, 'user not found!'));
    if (!isCorrect) return next(createError(400, 'wrong credentials!'));

    const token = jwt.sign({ id: user._id }, process.env.JWT);
    const { password, ...others } = user._doc;
    res
      .cookie('accsess_token', token, {
        httpOnly: true,
      })
      .status(200)
      .json(others);
  } catch (err) {
    next(err);
  }
};

//GOOGLE
export const google = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      const token = jwt.sign({ id: user._id }, process.env.JWT);
      res
        .cookie('accsess_token', token, {
          httpOnly: true,
        })
        .status(200)
        .json(user._doc);
    } else {
      const newUser = new User({
        ...req.body,
        fromGoogle: true,
      });
      const savedUser = await newUser.save();
      const token = jwt.sign({ id: savedUser._id }, process.env.JWT);
      res
        .cookie('accsess_token', token, {
          httpOnly: true,
        })
        .status(200)
        .json(savedUser._doc);
    }
  } catch (err) {
    next(err);
  }
};
